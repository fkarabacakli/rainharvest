import {
  Cpu,
  Wifi,
  WifiOff,
  Power,
  Droplets,
  Sprout,
  Clock,
  ArrowRight,
  MapPin,
} from "lucide-react"

import { Link } from "react-router-dom"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import type { Device } from "@/types/device.types"

interface DeviceCardProps {
  device: Device
  showDetailsButton?: boolean
}

export default function DeviceCard({
  device,
  showDetailsButton = true,
}: DeviceCardProps) {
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
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="space-y-5 p-5">

        {/* Device Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-teal-50">
              <Cpu className="size-6 text-teal-600" />
            </div>

            <div className="min-w-0">
              <h3 className="truncate font-semibold text-slate-900">
                {device.name}
              </h3>

              <p className="text-xs text-slate-500">
                {device.id}
              </p>
            </div>
          </div>

          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
              device.isOnline
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-700"
            )}
          >
            {device.isOnline ? (
              <Wifi className="size-3" />
            ) : (
              <WifiOff className="size-3" />
            )}

            {device.isOnline ? "Online" : "Offline"}
          </span>
        </div>

        {/* Site Information */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <MapPin className="size-4" />

          {device.siteId
            ? "Assigned to a site"
            : "Unassigned device"}
        </div>

        <div className="border-t border-slate-100" />

        {/* Actuator States */}
        <div className="space-y-2">
          {states.map((state) => {
            const Icon = state.icon

            const unknown =
              state.active === undefined ||
              !device.isOnline

            return (
              <div
                key={state.label}
                className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5"
              >
                <div className="flex items-center gap-2">
                  <Icon className="size-4 text-slate-500" />

                  <span className="text-sm text-slate-700">
                    {state.label}
                  </span>
                </div>

                <span
                  className={cn(
                    "rounded-full px-2 py-1 text-xs font-medium",
                    unknown
                      ? "bg-amber-100 text-amber-700"
                      : state.active
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-200 text-slate-600"
                  )}
                >
                  {unknown
                    ? "UNKNOWN"
                    : state.active
                      ? state.activeLabel
                      : state.inactiveLabel}
                </span>
              </div>
            )
          })}
        </div>

        {/* Last Seen */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Clock className="size-4" />

          <span>
            Last seen:{" "}
            {device.lastSeenAt
              ? new Date(device.lastSeenAt).toLocaleString()
              : "Never"}
          </span>
        </div>

        {/* Details Button */}
        {showDetailsButton && (
          <Button
            asChild
            variant="outline"
            className="w-full justify-between"
          >
            <Link
              to={`/devices/${encodeURIComponent(device.id)}`}
            >
              View details
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        )}

      </CardContent>
    </Card>
  )
}