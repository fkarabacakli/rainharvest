import {
  Power,
  Droplets,
  Sprout,
} from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"

import type { Device } from "@/types/device.types"

interface ActuatorOverviewProps {
  device: Device
}

export default function ActuatorOverview({
  device,
}: ActuatorOverviewProps) {
  const actuators = device.actuators

  const states = [
    {
      title: "Water Pump",
      active: actuators?.pumpOn,
      activeLabel: "ON",
      inactiveLabel: "OFF",
      icon: Power,
      description: "Water pump relay status",
    },
    {
      title: "Water Valve",
      active: actuators?.valveOpen,
      activeLabel: "OPEN",
      inactiveLabel: "CLOSED",
      icon: Droplets,
      description: "Water valve position",
    },
    {
      title: "Irrigation",
      active: actuators?.irrigating,
      activeLabel: "ACTIVE",
      inactiveLabel: "INACTIVE",
      icon: Sprout,
      description: "Current irrigation operation",
    },
  ]

  return (
    <section className="space-y-4">

      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Actuator Status
        </h2>

        <p className="text-sm text-slate-500">
          Monitor real-time pump and valve states.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        {states.map((state) => {
          const Icon = state.icon

          const isUnknown =
            !device.isOnline ||
            state.active === undefined

          const label = isUnknown
            ? "UNKNOWN"
            : state.active
              ? state.activeLabel
              : state.inactiveLabel

          return (
            <Card key={state.title}>
              <CardContent className="space-y-4 p-5">

                <div className="flex items-center justify-between">

                  <p className="text-sm font-medium text-slate-500">
                    {state.title}
                  </p>

                  <div
                    className={`flex size-11 items-center justify-center rounded-xl ${
                      isUnknown
                        ? "bg-amber-50 text-amber-600"
                        : state.active
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <Icon className="size-5" />
                  </div>

                </div>

                <p
                  className={`text-2xl font-bold ${
                    isUnknown
                      ? "text-amber-600"
                      : state.active
                        ? "text-emerald-600"
                        : "text-slate-700"
                  }`}
                >
                  {label}
                </p>

                <p className="text-xs text-slate-500">
                  {state.description}
                </p>

              </CardContent>
            </Card>
          )
        })}

      </div>

      {actuators?.reportedAt && (
        <p className="text-xs text-slate-500">
          Last actuator update:{" "}
          {new Date(
            actuators.reportedAt
          ).toLocaleString()}
        </p>
      )}

      {!device.isOnline && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Device is offline. Current actuator states
          cannot be confirmed.
        </div>
      )}

    </section>
  )
}