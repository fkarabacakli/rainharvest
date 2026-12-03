export type CommandAction =
  | "irrigate"
  | "stop"
  | "pump_on"
  | "pump_off"
  | "valve_open"
  | "valve_close"

export type CommandStatus =
  | "Sent"
  | "Accepted"
  | "Rejected"
  | "Completed"
  | "Expired"

export type CommandSource =
  | "Manual"
  | "Rule"

export interface Command {
  id: string
  deviceId: string
  action: string
  durationS: number | string | null
  source: CommandSource
  requestedBy: string | null
  reason: string | null
  status: CommandStatus
  statusReason: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateCommandRequest {
  action: CommandAction
  durationS?: number | null
}