import { useState } from "react"

import {
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Cpu,
} from "lucide-react"

import { Button } from "@/components/ui/button"

import { useAuth } from "@/hooks/useAuth"
import { useDevices, useDevice } from "@/hooks/useDevices"
import { useDeviceSettings } from "@/hooks/useDeviceSettings"

import DeviceSelector from "@/features/irrigation/components/DeviceSelector"
import ActuatorOverview from "@/features/irrigation/components/ActuatorOverview"
import ManualIrrigation from "@/features/irrigation/components/ManualIrrigation"
import LidControl from "@/features/irrigation/components/LidControl"
import SafetyConditions from "@/features/irrigation/components/SafetyConditions"
import AutomaticIrrigation from "@/features/irrigation/components/AutomaticIrrigation"
import CommandHistory from "@/features/irrigation/components/CommandHistory"

export default function IrrigationPage() {
  const { user } = useAuth()

  const isAdmin = user?.role === "Admin"

  const [selectedDeviceId, setSelectedDeviceId] =
    useState("")

  const devicesQuery = useDevices()

  const devices = devicesQuery.data ?? []

  const activeDeviceId = devices.some(
    (device) => device.id === selectedDeviceId
  )
    ? selectedDeviceId
    : devices[0]?.id ?? ""

  const deviceQuery = useDevice(activeDeviceId)

  const settingsQuery =
    useDeviceSettings(activeDeviceId)

  const device =
    deviceQuery.data?.device ??
    devices.find(
      (item) => item.id === activeDeviceId
    )

  const reading =
    deviceQuery.data?.latestReading ?? null

  const settings = settingsQuery.data

  const isRefreshing =
    devicesQuery.isFetching ||
    deviceQuery.isFetching ||
    settingsQuery.isFetching

  function handleRefresh() {
    void devicesQuery.refetch()

    if (activeDeviceId) {
      void deviceQuery.refetch()
      void settingsQuery.refetch()
    }
  }

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Irrigation & Controls
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage irrigation operations and monitor
            device actuator states.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw
            className={`size-4 ${
              isRefreshing ? "animate-spin" : ""
            }`}
          />

          Refresh
        </Button>

      </div>

      {devicesQuery.isLoading && (
        <div className="flex min-h-64 items-center justify-center gap-3">
          <LoaderCircle className="size-7 animate-spin text-teal-600" />

          <p className="text-sm text-slate-500">
            Loading devices...
          </p>
        </div>
      )}

      {devicesQuery.isError && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle className="size-5" />

          <p className="flex-1 text-sm">
            Unable to load devices.
          </p>

          <Button
            variant="outline"
            onClick={() => devicesQuery.refetch()}
          >
            Try again
          </Button>
        </div>
      )}

      {!devicesQuery.isLoading &&
        !devicesQuery.isError &&
        devices.length === 0 && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-white p-6">

            <Cpu className="size-12 text-slate-400" />

            <h2 className="font-semibold text-slate-900">
              No devices available
            </h2>

            <p className="text-center text-sm text-slate-500">
              There are no accessible devices
              for this account.
            </p>

          </div>
        )}

      {!devicesQuery.isLoading &&
        !devicesQuery.isError &&
        devices.length > 0 && (
          <>
            <DeviceSelector
              devices={devices}
              selectedDeviceId={activeDeviceId}
              onDeviceChange={setSelectedDeviceId}
            />

            {deviceQuery.isLoading && (
              <div className="flex items-center justify-center gap-2 py-10">
                <LoaderCircle className="size-6 animate-spin text-teal-600" />

                <p className="text-sm text-slate-500">
                  Loading device details...
                </p>
              </div>
            )}

            {deviceQuery.isError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                Unable to load device details.
                Please refresh the page.
              </div>
            )}

            {device &&
              !deviceQuery.isLoading &&
              !deviceQuery.isError && (
                <div
                  key={device.id}
                  className="space-y-6"
                >

                  <ActuatorOverview device={device} />

                  <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

                   <ManualIrrigation
  device={device}
  settings={settings}
  canControl={Boolean(user)}
/>

                    <SafetyConditions
                      reading={reading}
                      settings={settings}
                      isOnline={device.isOnline}
                    />

                  </div>

                  <LidControl
                    device={device}
                    canControl={Boolean(user)}
                  />

                  <AutomaticIrrigation
                    board={device.board}
                    settings={settings}
                    isAdmin={isAdmin}
                    isLoading={settingsQuery.isLoading}
                  />

                  <CommandHistory
                    deviceId={device.id}
                  />

                </div>
              )}
          </>
        )}

    </div>
  )
}