import {
  useEffect,
  useState,
  type ReactNode,
} from "react"

import {
  HubConnectionState,
  type HubConnection,
} from "@microsoft/signalr"

import { useQueryClient } from "@tanstack/react-query"

import { useAuth } from "@/hooks/useAuth"

import { createSignalRConnection } from "@/services/signalr.service"

import {
  SignalRContext,
  type SignalRStatus,
} from "@/providers/signalr-context"

import { showAlertToast } from "@/features/alerts/utils/alertToasts"

import type { Alert } from "@/types/alert.types"

import type {
  BoardStatus,
  Device,
  DeviceDetail,
  LidState,
  Reading,
} from "@/types/device.types"

interface ReadingReceivedEvent {
  deviceId: string
  reading: Reading
  board: BoardStatus | null
}

interface DeviceStatusChangedEvent {
  deviceId: string
  isOnline: boolean
  at: string
}

interface ActuatorStateChangedEvent {
  deviceId: string
  pumpOn: boolean
  irrigating: boolean
  at: string
  lid: LidState | null
}

interface SignalRProviderProps {
  children: ReactNode
}

export function SignalRProvider({
  children,
}: SignalRProviderProps) {
  const { isAuthenticated, token } = useAuth()
  const queryClient = useQueryClient()

  const [connection, setConnection] =
    useState<HubConnection | null>(null)

  const [status, setStatus] =
    useState<SignalRStatus>("disconnected")

  useEffect(() => {
    if (!isAuthenticated || !token) {
      return
    }

    let disposed = false

    let retryTimer:
      | ReturnType<typeof setTimeout>
      | undefined

    const hub = createSignalRConnection()

    // Refresh REST data after connecting
    function refreshData() {
      void queryClient.invalidateQueries({
        queryKey: ["devices"],
      })

      void queryClient.invalidateQueries({
        queryKey: ["alerts"],
      })

      void queryClient.invalidateQueries({
        queryKey: ["commands"],
      })
    }

    // ReadingReceived
    hub.on(
      "ReadingReceived",
      (event: ReadingReceivedEvent) => {
        if (disposed) return

        const { deviceId, reading } = event

        // A recovered reading is from the past and says nothing about the board now
        const board = reading.isRecovered
          ? {}
          : { board: event.board }

queryClient.setQueryData<Device[]>(
  ["devices"],
  (previous) =>
    previous?.map((device) =>
      device.id === deviceId
        ? {
            ...device,
            ...board,
            lastSeenAt: reading.receivedAt,
          }
        : device
    )
)
        queryClient.setQueryData<Reading>(
          ["devices", deviceId, "latest-reading"],
          reading
        )

        queryClient.setQueryData<DeviceDetail>(
          ["devices", deviceId],
          (previous) => {
            if (!previous) return previous

            return {
  ...previous,
  device: {
    ...previous.device,
    ...board,
    lastSeenAt: reading.receivedAt,
  },
  latestReading: reading,
}
          }
        )
      }
    )

    // DeviceStatusChanged
    hub.on(
      "DeviceStatusChanged",
      (event: DeviceStatusChangedEvent) => {
        if (disposed) return

        queryClient.setQueryData<Device[]>(
          ["devices"],
          (previous) =>
            previous?.map((device) =>
              device.id === event.deviceId
                ? {
                    ...device,
                    isOnline: event.isOnline,
                  }
                : device
            )
        )

        queryClient.setQueryData<DeviceDetail>(
          ["devices", event.deviceId],
          (previous) => {
            if (!previous) return previous

            return {
              ...previous,
              device: {
                ...previous.device,
                isOnline: event.isOnline,
              },
            }
          }
        )
      }
    )

    // ActuatorStateChanged
    hub.on(
      "ActuatorStateChanged",
      (event: ActuatorStateChangedEvent) => {
        if (disposed) return

        const actuators = {
          pumpOn: event.pumpOn,
          irrigating: event.irrigating,
          reportedAt: event.at,
          lid: event.lid,
        }

        queryClient.setQueryData<Device[]>(
          ["devices"],
          (previous) =>
            previous?.map((device) =>
              device.id === event.deviceId
                ? {
                    ...device,
                    actuators,
                  }
                : device
            )
        )

        queryClient.setQueryData<DeviceDetail>(
          ["devices", event.deviceId],
          (previous) => {
            if (!previous) return previous

            return {
              ...previous,
              device: {
                ...previous.device,
                actuators,
              },
            }
          }
        )
      }
    )

    // CommandUpdated
    hub.on("CommandUpdated", () => {
      if (disposed) return

      void queryClient.invalidateQueries({
        queryKey: ["commands"],
      })
    })

    // Alert events
    function refreshAlerts() {
      if (disposed) return

      void queryClient.invalidateQueries({
        queryKey: ["alerts"],
      })
    }

    function notifyAlert(alert: Alert) {
      if (disposed) return

      showAlertToast(alert)
      refreshAlerts()
    }

    hub.on("AlertRaised", notifyAlert)
    hub.on("AlertResolved", notifyAlert)
    hub.on("AlertAcknowledged", refreshAlerts)

    // Connection lifecycle
    hub.onreconnecting(() => {
      if (!disposed) {
        setStatus("reconnecting")
      }
    })

    hub.onreconnected(() => {
      if (!disposed) {
        setStatus("connected")
        refreshData()
      }
    })

    hub.onclose(() => {
      if (!disposed) {
        setStatus("disconnected")
        scheduleRetry()
      }
    })

    function scheduleRetry() {
      if (disposed || retryTimer !== undefined) {
        return
      }

      retryTimer = setTimeout(() => {
        retryTimer = undefined
        void startConnection()
      }, 5000)
    }

    async function startConnection() {
      if (
        disposed ||
        hub.state !== HubConnectionState.Disconnected
      ) {
        return
      }

      setStatus("connecting")

      try {
        await hub.start()

        if (disposed) {
          await hub.stop()
          return
        }

        setConnection(hub)
        setStatus("connected")

        refreshData()

        console.info("RainHarvest SignalR connected")
      } catch (error) {
        if (disposed) return

        console.warn(
          "SignalR connection failed:",
          error
        )

        setStatus("disconnected")
        scheduleRetry()
      }
    }

    void startConnection()

    // Cleanup on logout or unmount
    return () => {
      disposed = true

      if (retryTimer !== undefined) {
        clearTimeout(retryTimer)
      }

      hub.off("ReadingReceived")
      hub.off("DeviceStatusChanged")
      hub.off("ActuatorStateChanged")
      hub.off("CommandUpdated")
      hub.off("AlertRaised")
      hub.off("AlertResolved")
      hub.off("AlertAcknowledged")

      void hub.stop().catch(console.warn)
    }
  }, [isAuthenticated, token, queryClient])

  const currentStatus = isAuthenticated
    ? status
    : "disconnected"

  return (
    <SignalRContext.Provider
      value={{
        connection: isAuthenticated ? connection : null,
        status: currentStatus,
        isConnected: currentStatus === "connected",
      }}
    >
      {children}
    </SignalRContext.Provider>
  )
}