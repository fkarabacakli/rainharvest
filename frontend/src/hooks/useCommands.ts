import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { commandsApi } from "@/api/commands.api"
import { useSignalR } from "@/hooks/useSignalR"

import type {
  CreateCommandRequest,
} from "@/types/command.types"

export function useCommands(deviceId: string) {
  const { isConnected } = useSignalR()

  return useQuery({
    queryKey: ["commands", deviceId],

    queryFn: () =>
      commandsApi.getCommands(deviceId),

    enabled: Boolean(deviceId),

    refetchInterval: (query) => {
      const hasPendingCommands =
        query.state.data?.some(
          (command) =>
            command.status === "Sent" ||
            command.status === "Accepted"
        )

      if (hasPendingCommands) {
        return 3000
      }

      return isConnected ? false : 5000
    },
  })
}

export function useCommand(commandId: string) {
  const { isConnected } = useSignalR()

  return useQuery({
    queryKey: ["commands", "detail", commandId],

    queryFn: () =>
      commandsApi.getCommand(commandId),

    enabled: Boolean(commandId),

    refetchInterval: (query) => {
      const status = query.state.data?.status

      if (
        status === "Sent" ||
        status === "Accepted"
      ) {
        return 3000
      }

      return isConnected ? false : 5000
    },
  })
}

export function useCreateCommand() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      deviceId,
      data,
    }: {
      deviceId: string
      data: CreateCommandRequest
    }) =>
      commandsApi.createCommand(deviceId, data),

    retry: false,

    onSettled: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["commands"],
      })

      await queryClient.invalidateQueries({
        queryKey: ["devices"],
      })
    },
  })
}