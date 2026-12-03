import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { settingsApi } from "@/api/settings.api"

import type {
  UpdateDeviceSettingsRequest,
} from "@/types/settings.types"

export function useDeviceSettings(deviceId: string) {
  return useQuery({
    queryKey: ["device-settings", deviceId],

    queryFn: () =>
      settingsApi.getSettings(deviceId),

    enabled: Boolean(deviceId),
  })
}

export function useUpdateDeviceSettings() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      deviceId,
      data,
    }: {
      deviceId: string
      data: UpdateDeviceSettingsRequest
    }) => settingsApi.updateSettings(deviceId, data),

    retry: false,

    onSuccess: async (response, variables) => {
      queryClient.setQueryData(
        ["device-settings", variables.deviceId],
        response.settings
      )

      await queryClient.invalidateQueries({
        queryKey: [
          "device-settings",
          variables.deviceId,
        ],
      })
    },
  })
}