import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { alertsApi } from "@/api/alerts.api"
import { useSignalR } from "@/hooks/useSignalR"

export function useAlerts() {
  const { isConnected } = useSignalR()

  return useQuery({
    queryKey: ["alerts"],

    queryFn: () => alertsApi.getAlerts(),

    staleTime: 30_000,

    refetchInterval: isConnected
      ? false
      : 10_000,

    retry: false,
  })
}

export function useAcknowledgeAlert() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (alertId: string) =>
      alertsApi.acknowledgeAlert(alertId),

    retry: false,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["alerts"],
      })
    },
  })
}