import { apiClient } from "@/api/client"

import type {
  AggregateResponse,
  AnalyticsRequest,
} from "@/types/analytics.types"

export const analyticsApi = {
  async getAggregateReadings({
    deviceId,
    from,
    to,
    bucket,
  }: AnalyticsRequest): Promise<AggregateResponse> {
    const response = await apiClient.get<AggregateResponse>(
      `/devices/${encodeURIComponent(deviceId)}/readings/aggregate`,
      {
        params: {
          from,
          to,
          bucket,
        },
      }
    )

    return response.data
  },
}