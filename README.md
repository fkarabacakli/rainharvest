# RainHarvest

Smart rainwater harvesting and irrigation management system. ESP32 devices send sensor data over MQTT; the backend stores it, runs the irrigation and water-quality rules, and serves a REST + SignalR API to the web panel.

| Folder | What |
|---|---|
| [`backend/`](backend/) | ASP.NET Core (.NET 10) API, device simulator, tests. See [backend/README.md](backend/README.md) |
| [`frontend/`](frontend/) | React + Vite web panel. See [frontend/README.md](frontend/README.md) |
| [`docker/`](docker/) | Configuration for the infrastructure containers (Mosquitto) |
| [`docker-compose.yml`](docker-compose.yml) | Runs the whole project |
| [architecture.md](architecture.md) | System architecture (hardware, layers, control logic) |
| [requirements.md](requirements.md) | Electronics and software list |

## Run everything with one command

All you need is **Docker** (Docker Desktop, Colima, or Docker Engine + Compose v2). No .NET or Node installation is needed.

```bash
git clone git@github.com:fkarabacakli/rainharvest.git
cd rainharvest
docker compose --profile full up -d --build
```

The first run takes a few minutes because images are downloaded and built. Then:

| What | Where |
|---|---|
| **Web panel** | http://localhost:8080 |
| API documentation (Scalar) | http://localhost:5255/scalar/ |
| Health check | http://localhost:5255/health |

Five services run: **web** (the panel, served by nginx, which also proxies `/api` and `/hubs` to the API), **api**, **simulator** (two fake devices: `node1`, `node2`), **db** (PostgreSQL + TimescaleDB) and **mosquitto** (MQTT broker).

### Login credentials (local development only)

| User | Password | What they see |
|---|---|---|
| `admin` | `admin-dev-password` | Everything, including admin pages |
| `demo` | `demo-dev-password` | Only `node1` and `node2` in the "Demo Ev" site |

## Profiles

| Command | Starts | Use it for |
|---|---|---|
| `docker compose --profile full up -d --build` | db, mosquitto, api, simulator, **web** | Trying out or demoing the whole system |
| `docker compose --profile backend up -d --build` | db, mosquitto, api, simulator | Panel development: run `npm run dev` in `frontend/` (http://localhost:5173, hot reload) |
| `docker compose up -d db mosquitto` | db, mosquitto | Backend development: run the API from the IDE |

Run all `docker compose` commands from the repository root.

## Settings

Copy [.env.example](.env.example) to `.env` (next to `docker-compose.yml`) to change ports, credentials or the simulator scenario. For example:

```bash
SIM_SCENARIO=drought   # normal | rain | drought | bad-water | flaky
WEB_PORT=8081
```

Then apply it with `docker compose --profile full up -d`. The scenarios are described in [backend/README.md](backend/README.md#changing-the-scenario).

## Common commands

```bash
docker compose --profile full ps                # what is running
docker compose --profile full logs -f api       # API logs
docker compose --profile full logs -f web       # panel / proxy logs
docker compose --profile full stop              # stop (data is kept)
docker compose --profile full down -v           # delete everything, start from scratch
docker compose --profile full up -d --build     # after a git pull (rebuilds changed images)
```
