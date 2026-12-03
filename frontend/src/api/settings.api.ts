import { apiClient } from "@/api/client"

import type {
  DeviceSettings,
  UpdateDeviceSettingsRequest,
  UpdateDeviceSettingsResponse,
} from "@/types/settings.types"

export const settingsApi = {
  async getSettings(
    deviceId: string
  ): Promise<DeviceSettings> {
    const response = await apiClient.get<DeviceSettings>(
      `/devices/${encodeURIComponent(deviceId)}/settings`
    )

    return response.data
  },

  async updateSettings(
    deviceId: string,
    data: UpdateDeviceSettingsRequest
  ): Promise<UpdateDeviceSettingsResponse> {
    const response =
      await apiClient.put<UpdateDeviceSettingsResponse>(
        `/devices/${encodeURIComponent(deviceId)}/settings`,
        data
      )

    return response.data
  },
}