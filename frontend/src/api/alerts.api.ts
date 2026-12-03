import { apiClient } from "@/api/client"

import type { Alert } from "@/types/alert.types"

export const alertsApi = {
  async getAlerts(): Promise<Alert[]> {
    const response = await apiClient.get<Alert[]>(
      "/alerts"
    )

    return response.data
  },

  async acknowledgeAlert(
    alertId: string
  ): Promise<Alert> {
    const response = await apiClient.post<Alert>(
      `/alerts/${encodeURIComponent(alertId)}/ack`
    )

    return response.data
  },
}