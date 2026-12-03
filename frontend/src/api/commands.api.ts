import { apiClient } from "@/api/client"

import type {
  Command,
  CreateCommandRequest,
} from "@/types/command.types"

export const commandsApi = {
  async getCommands(
    deviceId: string
  ): Promise<Command[]> {
    const response = await apiClient.get<Command[]>(
      `/devices/${encodeURIComponent(deviceId)}/commands`
    )

    return response.data
  },

  async getCommand(
    commandId: string
  ): Promise<Command> {
    const response = await apiClient.get<Command>(
      `/commands/${encodeURIComponent(commandId)}`
    )

    return response.data
  },

  async createCommand(
    deviceId: string,
    data: CreateCommandRequest
  ): Promise<Command> {
    const response = await apiClient.post<Command>(
      `/devices/${encodeURIComponent(deviceId)}/commands`,
      data
    )

    return response.data
  },
}