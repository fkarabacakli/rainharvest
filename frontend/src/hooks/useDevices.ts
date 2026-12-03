import { useQuery } from "@tanstack/react-query"
import { devicesApi } from "@/api/devices.api"
import { useSignalR } from "@/hooks/useSignalR"

export function useDevices() {
  const { isConnected } = useSignalR()

  return useQuery({
    queryKey: ["devices"],
    queryFn: devicesApi.getDevices,
    refetchInterval: isConnected ? false : 10000,
  })
}

export function useDevice(deviceId: string) {
  const { isConnected } = useSignalR()

  return useQuery({
    queryKey: ["devices", deviceId],
    queryFn: () => devicesApi.getDevice(deviceId),
    enabled: Boolean(deviceId),
    refetchInterval: isConnected ? false : 10000,
  })
}

export function useLatestReading(deviceId: string) {
  const { isConnected } = useSignalR()

  return useQuery({
    queryKey: ["devices", deviceId, "latest-reading"],
    queryFn: () => devicesApi.getLatestReading(deviceId),
    enabled: Boolean(deviceId),
    refetchInterval: isConnected ? false : 10000,
  })
}