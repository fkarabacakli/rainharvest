import { useQuery } from "@tanstack/react-query"

import { analyticsApi } from "@/api/analytics.api"

import type {
  AnalyticsRequest,
} from "@/types/analytics.types"

export function useAnalytics({
  deviceId,
  from,
  to,
  bucket,
}: AnalyticsRequest) {
  return useQuery({
    queryKey: [
      "analytics",
      deviceId,
      from,
      to,
      bucket,
    ],

    queryFn: () =>
      analyticsApi.getAggregateReadings({
        deviceId,
        from,
        to,
        bucket,
      }),

    enabled: Boolean(deviceId && from && to),

    staleTime: 60_000,

    retry: false,
  })
}