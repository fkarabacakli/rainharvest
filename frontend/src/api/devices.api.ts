import { apiClient } from "@/api/client"

import type {
  Device,
  DeviceDetail,
  Reading,
} from "@/types/device.types"

export const devicesApi = {
  async getDevices(): Promise<Device[]> {
    const response = await apiClient.get<Device[]>("/devices")

    return response.data
  },

  async getDevice(deviceId: string): Promise<DeviceDetail> {
    const response = await apiClient.get<DeviceDetail>(
      `/devices/${deviceId}`
    )

    return response.data
  },

  async getLatestReading(deviceId: string): Promise<Reading> {
    const response = await apiClient.get<Reading>(
      `/devices/${deviceId}/readings/latest`
    )

    return response.data
  },
}