# Real-Time Contract (SignalR)

> Live data for the panel. It complements the REST API: load the initial state from REST, then listen for changes here.
> Code counterpart: `src/RainHarvest.Api/Features/Live/` (`ILiveClient` is the source of truth for the event list).

## Connection

| | |
|---|---|
| URL | `http://localhost:5255/hubs/live` |
| Credentials | The token obtained from `POST /api/v1/auth/token`. The SignalR client sends it as the `access_token` query parameter (because headers cannot be sent over WebSocket). |
| Direction | Server → client only. There are no hub methods to call. |
| JSON | camelCase; enums as strings (`"Rule"`, `"Accepted"`, `"TankLow"`) |

If the token is missing or invalid, the connection is rejected with 401. When the token expires (8 hours), get a new token and reconnect.

## Who receives what

- **User:** As soon as they connect, they receive the device events of every site they are a member of. Events from other sites are never sent to them.
- **Admin:** Receives events from all devices, including devices without a site.
- If membership changes, the new state takes effect **after reconnecting**.

Filtering happens on the server. The client does not need to subscribe; if it wants to show a specific device, it filters incoming events by their `deviceId` field.

## Events

| Event | When | Payload |
|---|---|---|
| `ReadingReceived` | Every valid telemetry message (≈ every 10 s, per device) | `{ deviceId, reading: ReadingDto, board }`; `board` is `null` for a recovered reading and for devices that report no board status |
| `DeviceStatusChanged` | A device went online/offline | `{ deviceId, isOnline, at }` |
| `ActuatorStateChanged` | A device reported its pump and lid state | `{ deviceId, pumpOn, irrigating, at, lid }`; `lid` is `null` without a lid |
| `CommandUpdated` | A command was created or its status changed | `CommandDto` (same as in REST) |
| `AlertRaised` | A new alert was opened | `AlertDto` |
| `AlertResolved` | The cause of the alert went away | `AlertDto` (`resolvedAt` set) |
| `AlertAcknowledged` | Someone acknowledged the alert | `AlertDto` (`acknowledgedAt` set) |

The `ReadingDto`, `CommandDto` and `AlertDto` schemas are defined in the OpenAPI document (`/openapi/v1.json`); they are identical to the REST responses. A measurement is `null` when the device has no such sensor or could not read it; do not show it as `0`.

### Example: manual irrigation flow

```
POST /devices/node1/commands {action:"irrigate", durationS:60}  → 202 { id, status:"Sent" }
CommandUpdated        { id, status:"Sent" }
CommandUpdated        { id, status:"Accepted" }
ActuatorStateChanged  { pumpOn:true, irrigating:true }
ReadingReceived       { reading: { levelPct: 64, soilPct: 31, ... } }   (during irrigation)
CommandUpdated        { id, status:"Completed" }
ActuatorStateChanged  { pumpOn:false, irrigating:false }
```

The order of events follows the device's message order. The client should always trust the most recently received `status`.

## Alerts

| `type` | `severity` | Opens | Closes automatically |
|---|---|---|---|
| `TankLow` | `Warning` | Tank below `levelMinPct` | When the tank rises above `levelMinPct + 5` |
| `DeviceOffline` | `Critical` | The device went offline | The device came back online |

- Old alerts may have the types `WaterQualityBad`, `UnexpectedFlow` or `PumpNoFlow`. They are no longer raised, because their sensors are gone.
- A device has at most one open alert of each type. No new alert is opened while the problem persists.
- The closing threshold is slightly stricter than the opening threshold (hysteresis), so a value hovering around the threshold does not keep opening and closing the alert.
- **Acknowledging** (`POST /alerts/{id}/ack`) does not close the alert; it only records that someone saw it. The alert closes when its cause goes away.

## Example client (TypeScript)

```ts
import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr";

const connection = new HubConnectionBuilder()
  .withUrl("http://localhost:5255/hubs/live", {
    accessTokenFactory: () => auth.accessToken, // access_token from the /auth/token response
  })
  .withAutomaticReconnect()
  .configureLogging(LogLevel.Warning)
  .build();

connection.on("ReadingReceived", ({ deviceId, reading }) => updateChart(deviceId, reading));
connection.on("CommandUpdated", (command) => updateCommand(command));
connection.on("AlertRaised", (alert) => showToast(alert.message));

await connection.start();
```

**After reconnecting,** events missed in between are not resent. In `onreconnected`, reload the data the screen needs from REST: `/devices`, `/alerts`, open commands.

## CORS

Allowed origins are read from the `Cors:AllowedOrigins` setting. In Development, `http://localhost:5173` (Vite), `:3000` (React/Next) and `:4200` (Angular) are allowed. If another address is needed, add it to `appsettings.Development.json`. The SignalR JS client sends the negotiate request with `withCredentials: true` by default; the backend allows this for permitted origins, so no extra client configuration is needed.
