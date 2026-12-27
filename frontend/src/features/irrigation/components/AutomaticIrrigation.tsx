import { useState } from "react"

import {
  Settings2,
  Sprout,
  Timer,
  Clock,
  LoaderCircle,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
} from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"

import { settingsApi } from "@/api/settings.api"

import { useUpdateDeviceSettings } from "@/hooks/useDeviceSettings"

import {
  toSettingsFormValues,
  toSettingsRequest,
  validateSettingsNumbers,
} from "@/features/settings/utils/settings.utils"

import type { BoardStatus } from "@/types/device.types"

import type {
  DeviceSettings,
} from "@/types/settings.types"

interface AutomaticIrrigationProps {
  settings: DeviceSettings | undefined
  isAdmin: boolean
  isLoading: boolean
  board: BoardStatus | null
}

export default function AutomaticIrrigation({
  settings,
  isAdmin,
  isLoading,
  board,
}: AutomaticIrrigationProps) {
  // Such a board decides for itself; the server sends it no automatic commands
  if (board && board.auto !== null) {
    return <BoardAutomation board={board} />
  }

  return (
    <ServerAutomation
      settings={settings}
      isAdmin={isAdmin}
      isLoading={isLoading}
    />
  )
}

function BoardAutomation({ board }: { board: BoardStatus }) {
  return (
    <Card>
      <CardContent className="space-y-5 p-5">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-teal-50">
              <Settings2 className="size-5 text-teal-600" />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Automatic Irrigation
              </h2>

              <p className="text-xs text-slate-500">
                Managed by the board itself
              </p>
            </div>
          </div>

          <span
            className={`text-sm font-medium ${
              board.auto
                ? "text-emerald-600"
                : "text-slate-500"
            }`}
          >
            {board.auto ? "Enabled" : "Disabled"}
          </span>
        </div>

        <div className="rounded-lg bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">
          This board runs its own automatic irrigation, so the
          server does not start watering on its own. Switch it on
          or off on the board. Manual irrigation works from here.
        </div>

        {board.pumpReason && (
          <p className="text-xs text-slate-500">
            Board status: {board.pumpReason}
          </p>
        )}

      </CardContent>
    </Card>
  )
}

function ServerAutomation({
  settings,
  isAdmin,
  isLoading,
}: Omit<AutomaticIrrigationProps, "board">) {
  const updateSettings = useUpdateDeviceSettings()

  const [pendingValue, setPendingValue] =
    useState<boolean | null>(null)

  const [isChecking, setIsChecking] = useState(false)

  const [error, setError] = useState<string | null>(null)

  const isBusy =
    isChecking || updateSettings.isPending

  function handleToggle(checked: boolean) {
    if (!settings || !isAdmin || isBusy || isLoading) {
      return
    }

    setError(null)
    updateSettings.reset()
    setPendingValue(checked)
  }

  async function handleConfirm() {
    if (
      !settings ||
      !isAdmin ||
      pendingValue === null ||
      isBusy
    ) {
      return
    }

    setIsChecking(true)
    setError(null)

    try {
      // Fetch the latest configuration before replacing it
      const latestSettings =
        await settingsApi.getSettings(settings.deviceId)

      const values = {
        ...toSettingsFormValues(latestSettings),
        autoIrrigation: pendingValue,
      }

      const errors = validateSettingsNumbers(values)

      if (Object.keys(errors).length > 0) {
        setError(
          "The current configuration contains invalid values. Review the device settings first."
        )

        setPendingValue(null)
        return
      }

      await updateSettings.mutateAsync({
        deviceId: settings.deviceId,
        data: toSettingsRequest(values),
      })

      setPendingValue(null)
    } catch {
      setError(
        "Unable to confirm the update. Refresh the device settings before trying again."
      )

      setPendingValue(null)
    } finally {
      setIsChecking(false)
    }
  }

  const items = settings
    ? [
        {
          title: "Dry Soil Threshold",
          value: `${settings.soilDryPct}%`,
          icon: Sprout,
        },
        {
          title: "Wet Soil Threshold",
          value: `${settings.soilWetPct}%`,
          icon: Sprout,
        },
        {
          title: "Irrigation Duration",
          value: `${settings.irrigationDurationS}s`,
          icon: Timer,
        },
        {
          title: "Cooldown Period",
          value: `${settings.irrigationCooldownS}s`,
          icon: Clock,
        },
      ]
    : []

  return (
    <Card>
      <CardContent className="space-y-5 p-5">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <div className="flex size-11 items-center justify-center rounded-xl bg-teal-50">
              <Settings2 className="size-5 text-teal-600" />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Automatic Irrigation
              </h2>

              <p className="text-xs text-slate-500">
                Sensor-based irrigation management
              </p>
            </div>

          </div>

          {settings && (
            <div className="flex items-center gap-3">

              <span
                className={`text-sm font-medium ${
                  settings.autoIrrigation
                    ? "text-emerald-600"
                    : "text-slate-500"
                }`}
              >
                {settings.autoIrrigation
                  ? "Enabled"
                  : "Disabled"}
              </span>

              <Switch
                checked={settings.autoIrrigation}
                disabled={
                  !isAdmin ||
                  isBusy ||
                  isLoading ||
                  pendingValue !== null
                }
                onCheckedChange={handleToggle}
                aria-label="Automatic irrigation"
              />

            </div>
          )}

        </div>

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-6 text-sm text-slate-500">

            <LoaderCircle className="size-5 animate-spin text-teal-600" />

            Loading settings...

          </div>
        ) : !settings ? (
          <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
            Device settings are unavailable.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

              {items.map((item) => {
                const Icon = item.icon

                return (
                  <div
                    key={item.title}
                    className="space-y-3 rounded-xl border bg-slate-50 p-4"
                  >
                    <Icon className="size-5 text-teal-600" />

                    <p className="text-xs text-slate-500">
                      {item.title}
                    </p>

                    <p className="text-xl font-semibold text-slate-900">
                      {item.value}
                    </p>

                  </div>
                )
              })}

            </div>

            <div className="rounded-lg bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">

              {settings.autoIrrigation
                ? "Automatic irrigation is enabled. The system evaluates sensor readings and configured rules before starting irrigation."
                : "Automatic irrigation is disabled. The system will not automatically initiate irrigation."}

            </div>

            {!isAdmin && (
              <p className="text-xs text-slate-500">
                Only administrators can modify irrigation settings.
              </p>
            )}

            {settings.isDefault && (
              <p className="text-xs text-slate-500">
                This device is currently using default settings.
              </p>
            )}

          </>
        )}

        {isBusy && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-700"
          >
            <LoaderCircle className="size-4 animate-spin" />

            Updating settings...
          </div>
        )}

        {!isBusy &&
          updateSettings.isSuccess &&
          updateSettings.data.configPublished && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700"
            >
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" />

              <span>
                Settings saved and device configuration published.
              </span>

            </div>
          )}

        {!isBusy &&
          updateSettings.isSuccess &&
          !updateSettings.data.configPublished && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-700"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />

              <span>
                Settings saved, but device configuration could not
                be published. Device synchronization is pending.
              </span>

            </div>
          )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />

            <span>{error}</span>
          </div>
        )}

        <Dialog
          open={pendingValue !== null}
          onOpenChange={(open) => {
            if (!open && !isBusy) {
              setPendingValue(null)
            }
          }}
        >
          <DialogContent>

            <DialogHeader>

              <DialogTitle>
                {pendingValue
                  ? "Enable Automatic Irrigation?"
                  : "Disable Automatic Irrigation?"}
              </DialogTitle>

              <DialogDescription>
                {pendingValue
                  ? "The system may automatically start irrigation when the configured sensor and safety conditions are met."
                  : "The system will no longer automatically initiate irrigation. This does not issue a stop command for an ongoing irrigation."}
              </DialogDescription>

            </DialogHeader>

            <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
              This change affects the selected device's
              irrigation behavior.
            </div>

            <DialogFooter>

              <Button
                type="button"
                variant="outline"
                disabled={isBusy}
                onClick={() => setPendingValue(null)}
              >
                Cancel
              </Button>

              <Button
                type="button"
                disabled={isBusy || !isAdmin}
                onClick={handleConfirm}
                className="bg-teal-600 text-white hover:bg-teal-700"
              >
                {isBusy && (
                  <LoaderCircle className="mr-2 size-4 animate-spin" />
                )}

                Confirm
              </Button>

            </DialogFooter>

          </DialogContent>
        </Dialog>

      </CardContent>
    </Card>
  )
}