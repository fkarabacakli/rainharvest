
# RainHarvest — Frontend

RainHarvest is an IoT-based smart rainwater harvesting and irrigation management system. The frontend provides a centralized interface for monitoring sensors, managing devices, controlling irrigation, and analyzing water usage.

## Features

- Real-time sensor monitoring
- Water tank level and water quality monitoring
- Soil moisture and temperature monitoring
- Rainfall detection
- Device connectivity and actuator monitoring
- Manual irrigation control
- Automatic irrigation configuration
- Irrigation command history
- Historical data visualization
- CSV export
- Real-time alerts and notifications
- Site and device assignment management
- User management
- Role-based access control
- Responsive interface

## Technology Stack

| Technology | Purpose |
|---|---|
| React | User interface |
| TypeScript | Type-safe development |
| Vite | Development and build tooling |
| Tailwind CSS v4 | Styling |
| shadcn/ui | UI components |
| React Router | Routing |
| TanStack Query | Server state management |
| Axios | REST API communication |
| SignalR | Real-time communication |
| Recharts | Data visualization |
| Lucide React | Icons |
| ESLint | Code quality |

## Application Modules

| Module | Description |
|---|---|
| Dashboard | System overview and live sensor readings |
| Devices | Device monitoring and actuator states |
| Sites | Site, device assignment, and member management |
| Irrigation | Manual control and automatic irrigation configuration |
| Analytics | Historical charts and CSV export |
| Alerts | Alert monitoring and acknowledgment |
| Settings | Device configuration and safety thresholds |
| Users | User management and role-based permissions |

## System Architecture

The frontend communicates with the RainHarvest backend through REST APIs and SignalR.

The backend manages MQTT communication, database operations, authentication, and command processing. The frontend does not communicate directly with IoT devices.

Device firmware and backend safety mechanisms remain responsible for safe physical operation.

## Getting Started

### Prerequisites

- Node.js 22.12+ or a compatible newer version
- npm
- Git
- Docker Desktop

### 1. Clone the repository

```bash
git clone https://github.com/fkarabacakli/rainharvest.git
cd rainharvest
```

### 2. Start the backend

```bash
cd backend
docker compose --profile full up -d --build
```

Check the backend services:

```bash
docker compose --profile full ps
```

### 3. Install frontend dependencies

Open a separate terminal from the repository root.

```bash
cd frontend
npm ci
```

### 4. Configure environment variables

Create a `.env.local` file from `.env.example`.

PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Linux or macOS:

```bash
cp .env.example .env.local
```

Environment variables:

```env
VITE_API_URL=http://localhost:5255/api/v1
VITE_SIGNALR_URL=http://localhost:5255/hubs/live
```

Do not store passwords, access tokens, or secrets in VITE environment variables.

### 5. Start the frontend

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

Sign in using a valid backend account.

## Backend Endpoints

| Service | URL |
|---|---|
| Backend API | http://localhost:5255 |
| API Documentation | http://localhost:5255/scalar/ |
| OpenAPI | http://localhost:5255/openapi/v1.json |
| Health Check | http://localhost:5255/health |
| SignalR Hub | http://localhost:5255/hubs/live |

## Project Structure

```text
frontend/
├── public/
├── src/
│   ├── api/
│   ├── assets/
│   ├── components/
│   │   └── ui/
│   ├── features/
│   │   ├── alerts/
│   │   ├── analytics/
│   │   ├── dashboard/
│   │   ├── devices/
│   │   ├── irrigation/
│   │   ├── settings/
│   │   ├── sites/
│   │   └── users/
│   ├── hooks/
│   ├── layouts/
│   ├── lib/
│   ├── pages/
│   ├── providers/
│   ├── routes/
│   ├── services/
│   ├── types/
│   ├── App.tsx
│   └── main.tsx
├── .env.example
├── package.json
├── package-lock.json
├── vite.config.ts
└── README.md
```

The application follows a modular, feature-based architecture.

## Authentication and Authorization

The application uses bearer token authentication with access tokens stored in session storage.

Protected routes require authentication. Administrator-only routes are restricted based on the user's role.

| Permission | Admin | User |
|---|---|---|
| View dashboard | Yes | Yes |
| View accessible devices | Yes | Yes |
| View accessible sites | Yes | Yes |
| Control accessible devices | Yes | Yes |
| View analytics | Yes | Yes |
| Acknowledge alerts | Yes | Yes |
| View device settings | Yes | Yes |
| Modify device settings | Yes | No |
| Manage sites | Yes | No |
| Manage device assignments | Yes | No |
| Manage site members | Yes | No |
| Manage users | Yes | No |

Backend authorization is responsible for enforcing access permissions.

## Real-Time Communication

SignalR provides live updates through the following events:

- ReadingReceived
- DeviceStatusChanged
- ActuatorStateChanged
- CommandUpdated
- AlertRaised
- AlertResolved
- AlertAcknowledged

The frontend supports automatic reconnection and refreshes relevant server data after reconnecting.

## Analytics

Historical sensor measurements can be viewed for:

- Last hour
- Last 6 hours
- Last 24 hours
- Last 7 days

Aggregated measurements can be exported as CSV.

Water usage is estimated from cumulative flow measurements and does not represent the total amount of collected rainwater.

## Irrigation Safety

Irrigation commands are submitted to the backend. Successful command submission does not guarantee physical execution.

Actual command results and actuator states are reported by the backend and connected device.

## Available Scripts

| Command | Description |
|---|---|
| npm run dev | Start development server |
| npm run lint | Run ESLint |
| npm run build | Create production build |
| npm run preview | Preview production build |

## Production Build

```bash
npm run lint
npm run build
npm run preview
```

Production files are generated in the `dist/` directory.

Page-level lazy loading is used to reduce the initial JavaScript bundle.

Production hosting requires appropriate HTTPS, CORS, and client-side routing configuration.

## Development and Testing

The backend simulator supports testing without physical IoT hardware.

Simulation scenarios include:

- Normal operation
- Rainfall
- Drought
- Poor water quality
- Intermittent device connectivity

Physical hardware behavior must be validated separately before deployment.

## Project

RainHarvest — Smart Rainwater Harvesting and Irrigation Management System.

Developed as a collaborative university engineering project.
