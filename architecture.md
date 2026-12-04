# System Architecture — Smart Rainwater Harvesting System

> Draft v0.1. Assumptions are at the bottom. Once approved, the pin plan and the MQTT contract will be finalized.

## 1. Physical water flow

```mermaid
flowchart LR
    R[Roof / collection surface] --> T[(Tank)]
    T -. when full .-> O[Overflow pipe]
    T --> P[[12V pump]]
    P --> V{{Solenoid valve<br/>NC, 12V}}
    V --> F((Flow sensor<br/>YF-S201))
    F --> S[Planter / plant]
```

- **The valve is on the outlet**, after the pump. It opens and closes the irrigation line. Because it is normally closed (NC), the tank does not drain through siphoning or leaks while the pump is off.
- **The pump** pushes water from the tank through the valve to the planter when the soil is dry. Because the pump provides pressure, cheap pilot-operated solenoid valves also open reliably.
- **Irrigation sequence:** open valve → start pump → stop pump → close valve. The pump never runs against a closed valve (see §3, interlock).
- **Water quality** is measured in the tank. If the water is bad, irrigation is blocked and an alert is raised. With this layout, dirty water cannot be rejected before it enters the tank.
- **Overflow** is handled by a passive overflow pipe; no electronic control is needed.
- **The flow sensor** sits on the valve outlet and measures the liters used. Liters collected are calculated from the change in tank level.

## 2. Layers

```mermaid
flowchart TB
    subgraph Field["Field (waterproof box)"]
        direction TB
        subgraph Sens["Sensors"]
            US[JSN-SR04T<br/>level]
            TU[Turbidity]
            PH[pH PH-4502C]
            RA[Rain]
            SM[Soil moisture]
            FL[Flow YF-S201]
            DS[DS18B20<br/>temperature]
        end
        ESP[ESP32 DevKit<br/>reading + local safety logic]
        OLED[OLED 0.96&quot;]
        REL[2-channel relay]
        PUMP[Pump 12V]
        VALVE[Valve 12V NC]
        Sens --> ESP
        ESP --> OLED
        ESP --> REL
        REL --> PUMP
        REL --> VALVE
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
| Sensing | 7 sensors | Raw measurements |
| Edge | ESP32 firmware | Reading, filtering, calibration, **safety interlocks**, MQTT publishing |
| Actuation | Relay + pump + valve | Physical control |
| Communication | HiveMQ Cloud (demo), Mosquitto (development) | Authenticated messaging |
| Backend | ASP.NET Core, .NET 10 | Storage, high-level rules, REST + SignalR API, JWT, alerts. Details: [backend/PLAN.md](backend/PLAN.md) |
| Presentation | Panel (separate team member) | UI built on the backend API |
| Analytics | Python | Water-savings reports and charts (using the backend's CSV export) |

> Note: The initial requirements list ([requirements.md](requirements.md)) suggested Node-RED for the backend. We decided to write our own backend in .NET instead.

## 3. Where does the control logic run?

**Core principle:** Rules that keep the system safe when the connection drops run on the ESP32; discretionary, changeable rules run on the backend.

| Rule | Where | Why |
|---|---|---|
| Stop the pump if the tank is empty (dry-run protection) | **ESP32** | The pump can burn out; this must not depend on the internet |
| **Interlock:** the pump does not run while the valve is closed; the valve does not close until the pump stops | **ESP32** | The pump is damaged if it pushes against a closed line |
| Block irrigation if the water is dirty | **ESP32** (thresholds can be updated from the backend) | Do not give dirty water to the plant |
| Pump runs at most N minutes (watchdog) | **ESP32** | If a command is lost, it must not run forever |
| If MQTT drops: pump off, valve closed | **ESP32** | Fail-safe |
| Irrigate when the soil is dry | Backend (fallback rule on the ESP32) | Threshold and schedule can be changed from the panel |
| Manual irrigation / pump / valve commands | Backend → ESP32 | The ESP32 may reject them based on its safety rules |
| Alerts, logging | Backend | |

A **normally closed (NC)** valve means that when power is lost, the irrigation line stays closed and the tank does not drain. This is the correct safe state.

## 4. MQTT contract (draft)

> **Current, binding version:** [backend/docs/mqtt.md](backend/docs/mqtt.md). This section is an overview only.

Root: `rainwater/<deviceId>/...` — for example `rainwater/node1/...`

| Topic | Direction | QoS / Retain | Content |
|---|---|---|---|
| `.../telemetry` | ESP32 → | 0 / no | Every 10 s, all sensors (JSON) |
| `.../state` | ESP32 → | 1 / yes | Pump/valve state, mode, last error |
| `.../status` | ESP32 → | 1 / yes | `online` / `offline` (LWT) |
| `.../cmd` | → ESP32 | 1 / no | `{"commandId":"…","action":"irrigate","durationS":60}` (the device handles the sequence); for maintenance `{"commandId":"…","action":"valve_open"}` |
| `.../config` | → ESP32 | 1 / yes | Thresholds: pH range, turbidity limit, level limits |

Telemetry example:

```json
{
  "ts": 1763800000,
  "levelPct": 64.2,
  "levelCm": 38.5,
  "turbidityNtu": 12.0,
  "ph": 6.9,
  "waterTempC": 18.4,
  "raining": true,
  "soilPct": 31,
  "flowLpm": 0.0,
  "flowTotalL": 142.7,
  "rssi": -61
}
```

## 5. Power domains

```mermaid
flowchart LR
    A[5V USB adapter] --> ESP[ESP32 + sensors + relay coil]
    B[12V 2A adapter] --> RC[Relay contacts] --> PV[Pump / Valve<br/>+ 1N4007 flyback]
    ESP -. no common GND, relay isolation .- RC
```

- The 12V side passes only through the relay contacts. It never touches the ESP32.
- The diodes are connected **in reverse parallel across the terminals** of the pump and the valve (not across the relay).

## 6. Draft pin plan

| Signal | GPIO | Note |
|---|---|---|
| pH (analog) | 34 | 5V → divider (10k/20k) |
| Turbidity (analog) | 35 | 5V → divider |
| Soil moisture (analog) | 32 | No divider needed if powered from 3.3V |
| Rain (analog AO) | 33 | Can be powered from 3.3V |
| JSN-SR04T TRIG | 25 | A 3.3V trigger is usually enough |
| JSN-SR04T ECHO | 36 (VP, input only) | 5V → divider |
| Flow sensor pulse | 39 (VN, input only) | 5V → divider, interrupt |
| DS18B20 data | 4 | **4.7 kΩ pull-up required** |
| Relay IN1 (pump) | 26 | |
| Relay IN2 (valve) | 27 | |
| OLED SDA / SCL | 21 / 22 | I²C |

Strapping pins (0, 2, 12, 15) and flash pins (6–11) are not used.

## 7. Items to add to the parts list

- **4.7 kΩ resistor**: pull-up for the DS18B20
- **Relay module**: choose a model that can be triggered at 3.3V (optocoupled, with a "high/low level trigger" jumper). Modules that only trigger at 5V are unreliable with the ESP32.
- **Fuse** (on the 12V line, ~2A): protection against short circuits
- **Float switch inside the tank** (optional): a second dry-run protection independent of the ultrasonic sensor. Cuts the pump when the tank is empty.

## 8. Assumptions and open questions

1. **Decision:** Valve on the outlet, after the pump (2026-11-22). As a consequence, dirty water can enter the tank; the system simply does not use it. A first-flush diverter can be added at the inlet later if needed.
2. There is a single flow sensor and it measures liters used. Liters collected are calculated from the tank level. Measuring it directly would require a second YF-S201.
3. The pH and turbidity sensors are placed in the tank.
4. The backend (.NET) runs on a laptop. While the laptop is off, the ESP32 continues with its local rules, but logging and notifications stop. This is enough for the demo. A Raspberry Pi could be considered for a permanent installation.
