export interface ActuatorState {
  pumpOn: boolean
  irrigating: boolean
  // null: the device has not reported its state yet
  reportedAt: string | null
  // null: the device has no lid
  lid: LidState | null
}

export type LidState =
  | "open"
  | "closed"
  | "moving"
  | "unknown"

export interface SensorReport {
  raw: number | null
  status: string | null
}

/** Reported by the ESP32 board with each reading */
export interface BoardStatus {
  reportedAt: string
  uptimeS: number | string | null
  auto: boolean | null
  pump1: boolean | null
  pump2: boolean | null
  pumpReason: string | null
  lamp: boolean | null
  solarDeg: number | string | null
  sensors: Record<string, SensorReport> | null
}

export interface Device {
  id: string
  name: string
  siteId: string | null
  isOnline: boolean
  lastSeenAt: string | null
  createdAt: string
  actuators: ActuatorState | null
  // null: not an ESP32 board
  board: BoardStatus | null
}

/** A null measurement: no such sensor, or it could not be read */
export interface Reading {
  receivedAt: string
  deviceTs: string | null
  levelPct: number | string | null
  soilPct: number | string | null
  airTempC: number | string | null
  airHumidityPct: number | string | null
  light1Pct: number | string | null
  light2Pct: number | string | null
  rssi: number | string
  isRecovered: boolean
}

export interface DeviceDetail {
  device: Device
  latestReading: Reading | null
}