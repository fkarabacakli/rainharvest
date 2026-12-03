import { createContext } from "react"

import type { HubConnection } from "@microsoft/signalr"

export type SignalRStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "reconnecting"

export interface SignalRContextType {
  connection: HubConnection | null
  status: SignalRStatus
  isConnected: boolean
}

export const SignalRContext =
  createContext<SignalRContextType | undefined>(undefined)