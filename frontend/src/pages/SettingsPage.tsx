import { useState } from "react"

import {
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Cpu,
  Settings2,
} from "lucide-react"

import { Button } from "@/components/ui/button"

import {
  Card,
  CardContent,
} from "@/components/ui/card"

import { useAuth } from "@/hooks/useAuth"
import { useDevices } from "@/hooks/useDevices"
import { useDeviceSettings } from "@/hooks/useDeviceSettings"

import DeviceSelector from "@/features/irrigation/components/DeviceSelector"

import DeviceSettingsForm from "@/features/settings/components/DeviceSettingsForm"

export default function SettingsPage() {
  const { isAdmin } = useAuth()

  const [selectedDeviceId, setSelectedDeviceId] =
    useState("")

  const devicesQuery = useDevices()

  const devices = devicesQuery.data ?? []

  const activeDeviceId = devices.some(
    (device) => device.id === selectedDeviceId
  )
    ? selectedDeviceId
    : devices[0]?.id ?? ""

  const settingsQuery =
    useDeviceSettings(activeDeviceId)

  const settings = settingsQuery.data

  const isRefreshing =
    devicesQuery.isFetching ||
    settingsQuery.isFetching

  const handleRefresh = () => {
    void devicesQuery.refetch()

    if (activeDeviceId) {
      void settingsQuery.refetch()
    }
  }

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Settings
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage device configuration, safety thresholds
            and irrigation preferences.
          </p>
        </div>

        <Button
          variant="outline"
          disabled={isRefreshing}
          onClick={handleRefresh}
        >
          <RefreshCw
            className={`mr-2 size-4 ${
              isRefreshing ? "animate-spin" : ""
            }`}
          />

          Refresh
        </Button>

      </div>

      {/* Devices Loading */}
      {devicesQuery.isLoading && (
        <Card>
          <CardContent className="flex min-h-40 items-center justify-center gap-3 text-slate-500">
            <LoaderCircle className="size-5 animate-spin" />

            <span className="text-sm">
              Loading devices...
            </span>
          </CardContent>
        </Card>
      )}

      {/* Devices Error */}
      {devicesQuery.isError && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 p-8 text-center">

            <AlertCircle className="size-8 text-red-500" />

            <p className="font-medium text-slate-800">
              Unable to load devices
            </p>

            <Button
              variant="outline"
              onClick={() => devicesQuery.refetch()}
            >
              Try Again
            </Button>

          </CardContent>
        </Card>
      )}

      {/* No Devices */}
      {!devicesQuery.isLoading &&
        !devicesQuery.isError &&
        devices.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 p-10 text-center">

              <Cpu className="size-10 text-slate-400" />

              <h3 className="font-semibold text-slate-800">
                No devices available
              </h3>

              <p className="text-sm text-slate-500">
                No accessible devices were found for
                your account.
              </p>

            </CardContent>
          </Card>
        )}

      {/* Device Settings */}
      {!devicesQuery.isLoading &&
        !devicesQuery.isError &&
        devices.length > 0 && (
          <>

            <DeviceSelector
              devices={devices}
              selectedDeviceId={activeDeviceId}
              onDeviceChange={setSelectedDeviceId}
            />

            {settingsQuery.isLoading && (
              <Card>
                <CardContent className="flex min-h-40 items-center justify-center gap-3 text-slate-500">

                  <LoaderCircle className="size-5 animate-spin" />

                  <span className="text-sm">
                    Loading device configuration...
                  </span>

                </CardContent>
              </Card>
            )}

            {settingsQuery.isError && (
              <Card>
                <CardContent className="flex flex-col items-center gap-3 p-8 text-center">

                  <AlertCircle className="size-8 text-red-500" />

                  <h3 className="font-semibold text-slate-800">
                    Unable to load settings
                  </h3>

                  <p className="text-sm text-slate-500">
                    Device configuration could not
                    be retrieved.
                  </p>

                  <Button
                    variant="outline"
                    onClick={() => settingsQuery.refetch()}
                  >
                    Try Again
                  </Button>

                </CardContent>
              </Card>
            )}

            {settings &&
              !settingsQuery.isLoading &&
              !settingsQuery.isError && (
                <div className="space-y-4">

                  <div className="flex items-center gap-2">
                    <Settings2 className="size-5 text-teal-600" />

                    <h2 className="text-lg font-semibold text-slate-800">
                      Device Configuration
                    </h2>
                  </div>

                  <DeviceSettingsForm
                    key={activeDeviceId}
                    settings={settings}
                    boardManaged={
                      devices.find(
                        (device) => device.id === activeDeviceId
                      )?.board?.auto != null
                    }
                    isAdmin={isAdmin}
                  />

                </div>
              )}

          </>
        )}

    </div>
  )
}