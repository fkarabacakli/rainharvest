# System Architecture — Smart Rainwater Harvesting System

> This describes the current hardware. The first design also had pH, turbidity, rain, flow and water temperature sensors and a solenoid valve; none of them were kept.

## 1. Physical water flow

```mermaid
flowchart LR
    R[Roof / collection surface] --> T[(Tank with servo lid)]
    T -. when full .-> O[Overflow pipe]
    T --> P1[[Pump 1]] --> S[Planter / field]
    T --> P2[[Pump 2]] --> S
```

- **Both pumps** draw from the same tank, water the same field, and always start and stop together.
- **The lid** is moved by a servo, only when a person asks for it. Its position is not measured.
- **Overflow** is handled by a passive overflow pipe; no electronic control is needed.

## 2. Layers

```mermaid
flowchart TB
    subgraph Field["Field (waterproof box)"]
        direction TB
        subgraph Sens["Sensors"]
            WL[Water level]
            SM[Soil moisture]
            AIR[DHT11<br/>air temperature, humidity]
            LDR[2 LDRs<br/>light]
        end
        ESP[ESP32 DevKit<br/>reading + local safety logic]
        REL[2-channel relay]
        PUMP[2 pumps]
        LID[Lid servo]
        SOL[Solar platform servo]
        LED[Streetlight LED]
        Sens --> ESP
        ESP --> REL
        REL --> PUMP
        ESP --> LID
        ESP --> SOL
        ESP --> LED
    end

    subgraph Cloud["Broker"]
        MQ[(HiveMQ Cloud — demo, TLS 8883<br/>local Mosquitto — development, 1883)]
    end

    subgraph Laptop["Backend — ASP.NET Core (.NET 10)"]
        MW[MqttWorker<br/>MQTT in/out]
        RE[Rule engine]
        API[REST API /api/v1<br/>JWT + Scalar]
        HUB[SignalR /hubs/live]
        DB[(PostgreSQL + TimescaleDB<br/>EF Core / Npgsql)]
    end

    SIM[Device simulator<br/>development and testing]
    PANEL[Panel<br/>separate team member]
    PY[Python<br/>pandas + matplotlib]
    PHONE[Phone]

    ESP <-- "Wi-Fi / MQTT" --> MQ
    SIM <-. "MQTT" .-> MQ
    MQ <--> MW
    MW --> DB
    MW --> RE
    RE -- command --> MW
    RE -- alert --> DB
    RE -- alert --> HUB
    API <--> DB
    API -- manual command --> MW
    MW --> HUB
    PANEL <-- "HTTP + JWT" --> API
    PANEL <-- "WebSocket" --> HUB
    API -- CSV export --> PY
    PANEL --> PHONE
```

| Layer | Component | Responsibility |
|---|---|---|
| Sensing | Water level, soil moisture, DHT11, 2 LDRs | Raw measurements |
| Edge | ESP32 firmware | Reading, filtering, calibration, **safety limits**, automatic irrigation, MQTT publishing |
| Actuation | Relay + 2 pumps, 2 servos, LED | Physical control |
| Communication | HiveMQ Cloud (demo), Mosquitto (development) | Authenticated messaging |
| Backend | ASP.NET Core, .NET 10 | Storage, high-level rules, REST + SignalR API, JWT, alerts. Details: [backend/PLAN.md](backend/PLAN.md) |
| Presentation | Panel (separate team member) | UI built on the backend API |
| Analytics | Python | Reports and charts (using the backend's CSV export) |

> Note: The initial requirements list ([requirements.md](requirements.md)) suggested Node-RED for the backend. We decided to write our own backend in .NET instead.

## 3. Where does the control logic run?

**Core principle:** Rules that keep the system safe when the connection drops run on the ESP32; discretionary, changeable rules run on the backend.

| Rule | Where | Why |
|---|---|---|
| Stop the pump if the tank is empty (dry-run protection) | **ESP32** | The pump can burn out; this must not depend on the internet |
| Pump runs at most N minutes (watchdog) | **ESP32** | If a command is lost, it must not run forever |
| Keep the limits above when MQTT drops | **ESP32** | A running irrigation still ends on time |
| Irrigate when the soil is dry | **ESP32** | Works without a connection. The backend's own rule only waters devices that do not report `auto` |
| Manual irrigation and lid commands | Backend → ESP32 | The ESP32 may reject them based on its safety rules |
| Alerts, logging | Backend | |

## 4. MQTT contract

> **Current, binding version:** [backend/docs/mqtt.md](backend/docs/mqtt.md). This section is an overview only.

Root: `rainwater/<deviceId>/...` — for example `rainwater/node1/...`

| Topic | Direction | QoS / Retain | Content |
|---|---|---|---|
| `.../telemetry` | ESP32 → | 0 / no | Every 5–10 s, the sensors the device has (JSON) |
| `.../state` | ESP32 → | 1 / yes | Pump and lid state, last command result |
| `.../status` | ESP32 → | 1 / yes | `online` / `offline` (LWT) |
| `.../cmd` | → ESP32 | 1 / no | `{"commandId":"…","action":"irrigate","durationS":60}` or `{"commandId":"…","action":"lid_open"}` |
| `.../config` | → ESP32 | 1 / yes | Limits: minimum tank level, longest pump run |

Telemetry example (the ESP32 board; all fields are in [backend/docs/mqtt.md](backend/docs/mqtt.md)):

```json
{
  "ts": 1763800000,
  "levelPct": 64,
  "soilPct": 31,
  "airTempC": 23.4,
  "airHumidityPct": 45,
  "light1Pct": 72,
  "light2Pct": 70,
  "auto": false,
  "lamp": false,
  "rssi": -61
}
```

## 5. Power

- The ESP32 pins only handle 3.3 V.
- The pumps are switched through the relay contacts, never directly from an ESP32 pin.
- The servos have their own 5 V supply. Its ground must be joined with the ESP32's ground.

## 6. Pins

| GPIO | Part |
|---|---|
| 4 | DHT11 data |
| 16 | Solar platform servo (MG996R) |
| 18 | Streetlight LED through 220 Ω |
| 25, 26 | Relay IN1 (pump 1), IN2 (pump 2) |
| 27 | Tank lid servo |
| 32, 33 | LDR 1, LDR 2, each with 10 kΩ to GND |
| 34 | Soil moisture sensor |
| 35 | Water level sensor |
