import { useEffect, useState } from "react"

import { Droplets, LoaderCircle, Square } from "lucide-react"

import { Button } from "@/components/ui/button"

import { useCommands, useCreateCommand } from "@/hooks/useCommands"
import { useDevices } from "@/hooks/useDevices"

import { describeOutcome } from "@/features/irrigation/utils/command.utils"

import type { Device } from "@/types/device.types"

/** Shown on every page while a device waters, so it can always be stopped. */
export default function ActiveIrrigations() {
  const { data: devices = [] } = useDevices()

  const active = devices.filter(
    (device) => device.isOnline && device.actuators?.pumpOn
  )

  if (active.length === 0) return null

  return (
    <section
      aria-label="Running irrigation"
      className="max-h-48 shrink-0 divide-y divide-sky-200 overflow-y-auto border-b border-sky-200 bg-sky-50 px-4 md:px-6 lg:px-8"
    >
      {active.map((device) => (
        <ActiveIrrigation key={device.id} device={device} />
      ))}
    </section>
  )
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const rest = String(seconds % 60).padStart(2, "0")

  return `${minutes}:${rest}`
}

function ActiveIrrigation({ device }: { device: Device }) {
  const [now, setNow] = useState(() => Date.now())

  const commandsQuery = useCommands(device.id)
  const stopCommand = useCreateCommand()

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)

    return () => clearInterval(timer)
  }, [])

  // None: the board started watering on its own, for an unknown time
  const running = commandsQuery.data?.find(
    (command) =>
      command.status === "Accepted" && command.durationS !== null
  )

  const duration = Number(running?.durationS ?? 0)

  const elapsed = running
    ? (now - new Date(running.updatedAt).getTime()) / 1000
    : 0

  // Limited to the duration, as this computer's clock may be off
  const remaining = Math.min(
    duration,
    Math.max(0, Math.ceil(duration - elapsed))
  )

  const progress =
    duration > 0
      ? ((duration - remaining) / duration) * 100
      : 0

  const stopping = commandsQuery.data?.find(
    (command) => command.id === stopCommand.data?.id
  ) ?? stopCommand.data

  const stopOutcome = stopping && describeOutcome(stopping)

  const stopFailed =
    stopCommand.isError || stopOutcome?.tone === "error"

  const isStopping =
    stopCommand.isPending || stopOutcome?.tone === "pending"

  return (
    <div className="space-y-2 py-3">
      <div className="flex items-center gap-3">
        <Droplets className="size-5 shrink-0 text-sky-600" />

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-sky-900">
            {device.name} is watering
          </p>

          <p className="text-xs text-sky-700">
            {commandsQuery.isLoading
              ? "Checking how long..."
              : !running
                ? "Started by the board"
                : remaining > 0
                  ? "Time left"
                  : "Finishing..."}

            {running && remaining > 0 && (
              <span className="ml-1 font-semibold tabular-nums">
                {formatTime(remaining)}
              </span>
            )}
          </p>
        </div>

        <Button
          className="h-10 shrink-0 gap-2 bg-red-600 text-white hover:bg-red-700"
          disabled={isStopping}
          aria-label={`Stop watering on ${device.name}`}
          onClick={() =>
            stopCommand.mutate({
              deviceId: device.id,
              data: { action: "stop" },
            })
          }
        >
          {isStopping ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <Square className="size-4" />
          )}

          {isStopping ? "Stopping..." : "Stop"}
        </Button>
      </div>

      {running && (
        <div
          role="progressbar"
          aria-label={`Irrigation progress of ${device.name}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          className="h-1.5 overflow-hidden rounded-full bg-sky-200"
        >
          <div
            className="h-full rounded-full bg-sky-600 transition-[width] duration-1000 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {stopFailed && (
        <p role="alert" className="text-sm text-red-700">
          Could not stop it.{" "}
          {stopOutcome?.text ??
            "Check the connection and try again."}
        </p>
      )}
    </div>
  )
}
