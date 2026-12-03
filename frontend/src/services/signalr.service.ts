import {
  HubConnectionBuilder,
  LogLevel,
  type HubConnection,
} from "@microsoft/signalr"

import { TOKEN_KEY } from "@/api/client"

export function createSignalRConnection(): HubConnection {
  return new HubConnectionBuilder()
    .withUrl(import.meta.env.VITE_SIGNALR_URL, {
      accessTokenFactory: () =>
        sessionStorage.getItem(TOKEN_KEY) ?? "",
    })
    .withAutomaticReconnect([
      0,
      2000,
      5000,
      10000,
      30000,
    ])
    .configureLogging(LogLevel.Warning)
    .build()
}
