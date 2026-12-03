import {
  Cpu,
  Wifi,
  WifiOff,
  Droplets,
  Power,
  Sprout,
  Clock,
  LoaderCircle,
  AlertCircle,
} from "lucide-react"

import { useDevices } from "@/hooks/useDevices"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function DeviceStatus() {
  const {
    data: devices = [],
    isLoading,
    isError,
  } = useDevices()

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">
          Device Status
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Monitor device connectivity and actuator states.
        </p>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center gap-2 py-10 text-slate-500">
          <LoaderCircle className="size-5 animate-spin" />
          Loading devices...
        </div>
      )}

      {isError && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle className="size-5" />
          Unable to load devices.
        </div>
      )}

      {!isLoading && !isError && devices.length === 0 && (
        <div className="rounded-xl border bg-white p-8 text-center text-sm text-slate-500">
          No accessible devices.
        </div>
      )}

      {!isLoading && !isError && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {devices.map((device) => {
            const actuators = device.actuators

            const states = [
              {
                label: "Water Pump",
                icon: Power,
                active: actuators?.pumpOn,
                activeLabel: "ON",
                inactiveLabel: "OFF",
              },
              {
                label: "Water Valve",
                icon: Droplets,
                active: actuators?.valveOpen,
                activeLabel: "OPEN",
                inactiveLabel: "CLOSED",
              },
              {
                label: "Irrigation",
                icon: Sprout,
                active: actuators?.irrigating,
                activeLabel: "ACTIVE",
                inactiveLabel: "INACTIVE",
              },
            ]

            return (
              <Card
                key={device.id}
                className="border-slate-200 bg-white shadow-sm"
              >
                <CardContent className="space-y-5 p-5">
                  {/* Device Header */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex size-12 items-center justify-center rounded-xl bg-teal-50">
                        <Cpu className="size-6 text-teal-600" />
                      </div>

                      <div>
                        <h3 className="font-semibold text-slate-900">
                          {device.name}
                        </h3>

                        <p className="text-xs text-slate-500">
                          Device
                        </p>
                      </div>
                    </div>

                    <Badge
                      className={
                        device.isOnline
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }
                    >
                      {device.isOnline ? (
                        <Wifi className="size-3" />
                      ) : (
                        <WifiOff className="size-3" />
                      )}

                      {device.isOnline ? "Online" : "Offline"}
                    </Badge>
                  </div>

                  {/* Actuator States */}
                  <div className="space-y-3 border-t border-slate-100 pt-4">
                    {!device.isOnline && (
                      <p className="text-xs text-amber-600">
                        Device offline. States may be outdated.
                      </p>
                    )}

                    {states.map((state) => (
                      <div
                        key={state.label}
                        className="flex items-center justify-between rounded-lg bg-slate-50 p-3"
                      >
                        <div className="flex items-center gap-3">
                          <state.icon className="size-4 text-slate-500" />

                          <span className="text-sm font-medium text-slate-700">
                            {state.label}
                          </span>
                        </div>

                        <Badge
                          className={
                            state.active === true
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-200 text-slate-600"
                          }
                        >
                          {state.active === undefined
                            ? "UNKNOWN"
                            : state.active
                              ? state.activeLabel
                              : state.inactiveLabel}
                        </Badge>
                      </div>
                    ))}
                  </div>

                  {/* Last Seen */}
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Clock className="size-4" />

                    Last seen:{" "}
                    {device.lastSeenAt
                      ? new Date(device.lastSeenAt).toLocaleString()
                      : "Unknown"}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </section>
  )
}