import {
  ShieldCheck,
  ShieldAlert,
  Droplets,
  Sprout,
} from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"

import type { Reading } from "@/types/device.types"
import type { DeviceSettings } from "@/types/settings.types"

interface SafetyConditionsProps {
  reading: Reading | null
  settings: DeviceSettings | undefined
  isOnline: boolean
}

export default function SafetyConditions({
  reading,
  settings,
  isOnline,
}: SafetyConditionsProps) {
  const hasData = Boolean(
    reading && settings && isOnline
  )

  // null: not measured. Never compare it, because Number(null) is 0.
  const measured = (
    value: number | string | null | undefined
  ) =>
    !hasData || value === null || value === undefined
      ? null
      : Number(value)

  const level = measured(reading?.levelPct)
  const soil = measured(reading?.soilPct)

  const conditions = [
    {
      title: "Tank Level",
      value: level === null ? null : `${level.toFixed(1)}%`,
      limit: `Minimum ${settings?.levelMinPct}%`,
      safe:
        level !== null &&
        level >= Number(settings?.levelMinPct),
      icon: Droplets,
    },
  ]

  const exceeded = conditions.some(
    (condition) => condition.value !== null && !condition.safe
  )

  // Without a tank level nothing can be said
  const verified = level !== null
  const allSafe = verified && !exceeded

  return (
    <Card>
      <CardContent className="space-y-5 p-5">

        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-teal-50">
            <ShieldCheck className="size-5 text-teal-600" />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Safety Conditions
            </h2>

            <p className="text-xs text-slate-500">
              Current readings and configured limits
            </p>
          </div>
        </div>

        <div
          className={`flex items-center gap-3 rounded-xl border p-4 ${
            exceeded
              ? "border-red-200 bg-red-50 text-red-700"
              : allSafe
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-slate-200 bg-slate-50 text-slate-600"
          }`}
        >
          {allSafe ? (
            <ShieldCheck className="size-5 shrink-0" />
          ) : (
            <ShieldAlert className="size-5 shrink-0" />
          )}

          <p className="text-sm font-medium">
            {exceeded
              ? "One or more safety limits are exceeded."
              : allSafe
                ? "Measured values are within configured limits."
                : "Safety conditions cannot be verified."}
          </p>
        </div>

        <div className="space-y-3">

          {conditions.map((condition) => {
            const Icon = condition.icon

            return (
              <div
                key={condition.title}
                className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-3"
              >
                <div className="flex items-center gap-3">
                  <Icon className="size-5 text-slate-500" />

                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      {condition.title}
                    </p>

                    <p className="text-xs text-slate-500">
                      {settings ? condition.limit : "Limit unavailable"}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-900">
                    {condition.value ?? "—"}
                  </p>

                  <p
                    className={`text-xs ${
                      condition.value === null
                        ? "text-slate-500"
                        : condition.safe
                          ? "text-emerald-600"
                          : "text-red-600"
                    }`}
                  >
                    {!hasData
                      ? "Unknown"
                      : condition.value === null
                        ? "Not measured"
                        : condition.safe
                          ? "Within limit"
                          : "Outside limit"}
                  </p>
                </div>
              </div>
            )
          })}

          <div className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
            <div className="flex items-center gap-3">
              <Sprout className="size-5 text-green-600" />

              <span className="text-sm text-slate-700">
                Soil Moisture
              </span>
            </div>

            <span className="text-sm font-semibold">
              {soil === null ? "—" : `${soil.toFixed(1)}%`}
            </span>
          </div>

        </div>

        <p className="text-xs leading-relaxed text-slate-500">
          These readings are informational. All commands
          remain subject to backend and device safety rules.
        </p>

      </CardContent>
    </Card>
  )
}