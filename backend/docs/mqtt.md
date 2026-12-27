# MQTT Contract

> The contract between the firmware (ESP32), the backend and the simulator.
> The code counterparts live in the `src/RainHarvest.Contracts` project; the JSON examples are pinned by unit tests (`TelemetryPayloadJsonTests`).
> Status: all topics are **final** (`telemetry`, `status`: M1; `cmd`, `state`, `config`: M3).

## Connection

| Setting | Value |
|---|---|
| Broker | Development: local Mosquitto `localhost:1883` (no TLS). Production: Mosquitto on the VPS, `<domain>:8883` (TLS, see [below](#production-connection-tls)) |
| Credentials | Username and password required; anonymous connections are disabled |
| Client ID | Unique per device, suggested: `esp32-<deviceId>`. A second client connecting with the same ID kicks the first one off |
| Keep-alive | 15 s recommended |
| Clean session | `true` |
| **Last Will** | Topic `rainwater/<deviceId>/status`, payload `offline`, **retain = true**, QoS 1 |

Right after connecting, the device must publish `online` to `rainwater/<deviceId>/status` (retain = true, QoS 1).

### Production connection (TLS)

- Host: the server's domain, port `8883`, username `device`. The password is `MQTT_DEVICE_PASSWORD` in the server's `.env`.
- The broker's certificate is signed by our own CA. Embed `docker/mosquitto/certs/ca.crt` in the firmware; do not use `setInsecure()`, which accepts any server.
- Connect with exactly the name the certificate was created for.
- The device clock must be set (NTP) before connecting, otherwise the certificate's dates cannot be checked.
- The account may publish only `telemetry`, `status` and `state`, and subscribe only to `cmd` and `config`.

```cpp
#include <WiFiClientSecure.h>

const char* CA_CERT = R"(-----BEGIN CERTIFICATE-----
...contents of ca.crt...
-----END CERTIFICATE-----
)";

WiFiClientSecure net;
PubSubClient mqtt(net);

void setupTls() {
  configTime(0, 0, "pool.ntp.org");
  while (time(nullptr) < 1700000000) delay(200);  // wait for NTP
  net.setCACert(CA_CERT);
  mqtt.setServer("panel.example.com", 8883);
}
```

## Device identity

`<deviceId>` may contain only letters, digits, `-` and `_`, at most 64 characters (e.g. `node1`, `rh-a1b2c3d4e5f6`). The backend ignores messages from topics that do not follow this rule.

- **Every device's id is unique and fixed.** It is either flashed into the firmware at the factory or derived from the ESP32's MAC address (e.g. `rh-` + the MAC in lowercase hex). The id is written on the box.
- **Plug and play:** An Admin registers the device with its id and site before its first connection. When the device sends its first message, it appears directly in the user's site.
- A device that was not pre-registered is registered automatically on its first message without a site, and only Admins can see it.
- **Security (out of scope, can be added later if needed):** Currently all devices share one MQTT account. The fix: each device gets its own MQTT password along with its id. The MQTT username becomes the device id, and the broker ACL allows the device to write only to `rainwater/<its own id>/#`. That way ids cannot be spoofed.

## Topics

| Topic | Direction | QoS | Retain | Body | Status |
|---|---|---|---|---|---|
| `rainwater/<id>/telemetry` | device → | 0 or 1 | no | JSON, below | final |
| `rainwater/<id>/status` | device → | 1 | **yes** | plain text: `online` / `offline` | final |
| `rainwater/<id>/state` | device → | 1 | yes | JSON, below | final |
| `rainwater/<id>/cmd` | → device | 1 | no | JSON, below | final |
| `rainwater/<id>/config` | → device | 1 | yes | JSON, below | final |

## `telemetry`

Every 5–10 seconds. JSON field names are **camelCase**. Unknown fields are ignored, so fields can be added without breaking the contract.

**Only `rssi` is required.** A device leaves out what it has no sensor for or cannot read right now (sensor fault, not calibrated yet). It must never send `0` or a guess instead: the backend stores a missing value as "not measured" and never waters on it.

What the ESP32 board sends:

```json
{
  "levelPct": 64,
  "soilPct": 31,
  "light1Pct": 72,
  "light2Pct": 70,
  "airTempC": 23.4,
  "airHumidityPct": 45,
  "rssi": -61,
  "ts": 1798380000,
  "uptimeS": 3600,
  "auto": false,
  "pump1": false,
  "pump2": false,
  "pumpReason": "auto off",
  "lamp": false,
  "solarDeg": 90,
  "sensors": {
    "soil": {"raw": 2100, "status": "ok"},
    "water": {"raw": 1280, "status": "ok"},
    "light1": {"raw": 2948},
    "light2": {"raw": 2867},
    "air": {"status": "ok"}
  }
}
```

| Field | Type | Valid range | Description |
|---|---|---|---|
| `rssi` | integer, **required** | −127–0 | Wi-Fi signal, dBm |
| `levelPct` | number | 0–100 | Tank fill level, % |
| `soilPct` | number | 0–100 | Soil moisture, % |
| `airTempC` | number | −40–80 | DHT11 air temperature, °C |
| `airHumidityPct` | number | 0–100 | DHT11 relative humidity, % |
| `light1Pct`, `light2Pct` | number | 0–100 | LDR readings, % of the ADC range |
| `ts` | integer | | Device clock, Unix seconds. Ignored if NTP is not synced (before 2024) |
| `uptimeS` | integer | ≥ 0 | Seconds since the board started |
| `auto` | bool | | Whether the board's own automatic irrigation is on, see below |
| `pump1`, `pump2`, `lamp` | bool | | Pump and streetlight outputs |
| `pumpReason` | string | ≤ 64 characters | Why the pumps are in their current state |
| `solarDeg` | number | 0–180 | Commanded angle of the solar platform; not measured |
| `sensors` | object | ≤ 16 entries | Per sensor: `raw` (ADC value) and `status` (`ok`, `fault`, `uncalibrated`) |

`auto`, `pump1`, `pump2`, `pumpReason`, `lamp`, `solarDeg`, `uptimeS` and `sensors` describe the board itself. Only their latest values are kept (`device.board` in the API); the measurements are stored as history.

**Automatic irrigation:** a board that sends `auto`, whether `true` or `false`, decides about automatic irrigation itself. The backend's rule never sends it a command; commands from people still go through. Without `auto`, the backend's rule waters the device, and only when both `soilPct` and `levelPct` are present.

For devices that buffer readings during an outage (the current board does not, so those readings are lost):

| Field | Type | Valid range | Description |
|---|---|---|---|
| `messageId` | string | 1–96 printable characters | Stable sample ID; reuse unchanged on retries and replay. Required with `replayed` |
| `replayed` | bool | | True when sending a sample buffered during an outage |

**Validation:** If `rssi` is missing or `null`, if a field has the wrong type, or if any value is out of range, the backend drops **the whole message** and logs it. An out-of-range value means a wiring, calibration or firmware bug; storing it would corrupt averages and rules.

**Time:** `received_at` remains the server receive time and TimescaleDB partition key. The original ESP32 measurement time is stored in `device_ts` when its clock is synchronized. Replayed readings are marked `is_recovered = true`; they stay available as history but do not trigger irrigation or alerts.

**Offline recovery:** Devices that support a persistent queue should assign each sample a stable `messageId`, save the sample and original `ts` to flash, and resend it with `replayed: true` after reconnecting. Use QoS 1 and remove a queued sample only after its matching publish acknowledgement. The backend stores a receipt unique to `(deviceId, messageId)`; repeated delivery is ignored. Older firmware may omit these two fields and remains compatible, but does not receive replay-level de-duplication.

## `status`

Plain text, case-insensitive: `online` or `offline`.

- `online`: published by the device itself when it connects.
- `offline`: published by the broker as the Last Will (when the device disconnects unexpectedly). If the device sends a clean `DISCONNECT` when shutting down, it must publish this itself first, because the Last Will is not triggered on a clean disconnect.
- An empty retained message clears the retained state; the backend ignores it.
- Every incoming `telemetry` message also marks the device as online.

## `cmd` (backend → device, QoS 1, no retain)

```json
{"commandId": "0193a0b4-…", "action": "irrigate", "durationS": 60}
```

| `action` | `durationS` | What the device must do |
|---|---|---|
| `irrigate` | required | Start both pumps; stop them when the time is up |
| `stop` | — | Stop the pumps, whoever started them |
| `pump_on` | required | Same as `irrigate` |
| `pump_off` | — | Same as `stop` |
| `lid_open`, `lid_close` | — | Move the tank lid. Only sent when a person asks for it |

The lid position is not measured, so `completed` for a lid command means the servo was told to move.

The duration is always capped by `config.pumpMaxS`. Unknown fields are ignored.

**The device rejects the command in these cases** (written as `state.reason`):

| `reason` | When |
|---|---|
| `tank_empty` | The tank is at or below `config.levelMinPct` |
| `busy` | The pumps are already running |
| `invalid` | Missing/invalid duration, unknown or unsupported `action`, no sensor reading yet, lid angles not set on the board |

## `state` (device → backend, QoS 1, **retain**)

Published on every change and after every connection. The device is the source of truth for the pumps and the lid.

```json
{"pumpOn": true, "irrigating": true, "lid": "closed",
 "lastCommandId": "0193a0b4-…", "lastCommandResult": "accepted", "reason": null}
```

| Field | Description |
|---|---|
| `pumpOn`, `irrigating` | Current state (required) |
| `lid` | `open`, `closed`, `moving` or `unknown`; left out by devices without a lid (optional) |
| `lastCommandId` | The command this change responds to (optional) |
| `lastCommandResult` | `accepted` (started), `rejected`, `completed` (finished or stopped) |
| `reason` | For `rejected`, from the table above; for `completed`, `tank_empty` if it stopped early because the tank ran empty |

The board also sends `valveOpen`, a leftover from an earlier design with a valve. It is ignored.

**Flow example** (`irrigate`): command arrives → `accepted` with `{pumpOn: true, irrigating: true}` → time is up → `completed` with everything `false`. If a `stop` arrives, first `completed` is published for the interrupted command, then `completed` for the `stop` itself.

The backend only moves a command's status forward (`Sent → Accepted → Completed`), so a re-delivered retained message causes no problems. A command with no response within 30 seconds is marked `Expired`; a late response corrects it.

## `config` (backend → device, QoS 1, **retain**)

```json
{"levelMinPct": 15, "pumpMaxS": 300}
```

- These are the device's own safety limits. It must enforce them even when the backend is unreachable.
- The backend republishes this message whenever the settings change and every time the device comes `online`.
- Before receiving a config, the device must use the values above as firmware defaults.
- The `DeviceController` class in the simulator is a working example of these rules; its unit tests (`DeviceControllerTests`) show the expected behavior step by step.
