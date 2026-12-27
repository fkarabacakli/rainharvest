import {
  Droplets,
  Sprout,
  Thermometer,
  Database,
  Wind,
} from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"

import {
  formatAnalyticsValue,
} from "@/features/analytics/utils/analytics.utils"

import type {
  AnalyticsSummaryData,
} from "@/types/analytics.types"

interface AnalyticsSummaryProps {
  summary: AnalyticsSummaryData
}

export default function AnalyticsSummary({
  summary,
}: AnalyticsSummaryProps) {
  const items = [
    {
      title: "Avg. Tank Level",
      value: formatAnalyticsValue(
        summary.averageTankLevel
      ),
      unit: "%",
      icon: Droplets,
      color: "text-cyan-600",
      background: "bg-cyan-50",
      description: "Average tank water level",
    },
    {
      title: "Avg. Soil Moisture",
      value: formatAnalyticsValue(
        summary.averageSoilMoisture
      ),
      unit: "%",
      icon: Sprout,
      color: "text-emerald-600",
      background: "bg-emerald-50",
      description: "Average soil moisture",
    },
    {
      title: "Avg. Air Temperature",
      value: formatAnalyticsValue(
        summary.averageAirTemperature
      ),
      unit: "°C",
      icon: Thermometer,
      color: "text-orange-600",
      background: "bg-orange-50",
      description: "Average air temperature",
    },
    {
      title: "Avg. Air Humidity",
      value: formatAnalyticsValue(
        summary.averageAirHumidity
      ),
      unit: "%",
      icon: Wind,
      color: "text-cyan-600",
      background: "bg-cyan-50",
      description: "Average relative humidity",
    },
  ]

  // Tank and soil always show; the rest only if the device measures it
  const measured = items.filter(
    (item, index) => index < 2 || item.value !== "—"
  )

  return (
    <div className="space-y-4">

      <div className="flex flex-wrap items-center justify-between gap-3">

        <h2 className="text-lg font-semibold text-slate-900">
          Analytics Summary
        </h2>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Database className="size-4" />

          {summary.totalSamples.toLocaleString("en-GB")}
          {" "}readings ·{" "}
          {summary.totalPoints} data points
        </div>

      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {measured.map((item) => {
          const Icon = item.icon

          return (
            <Card key={item.title}>
              <CardContent className="space-y-4 p-5">

                <div className="flex items-center justify-between gap-3">

                  <p className="text-sm font-medium text-slate-500">
                    {item.title}
                  </p>

                  <div
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${item.background}`}
                  >
                    <Icon
                      className={`size-5 ${item.color}`}
                    />
                  </div>

                </div>

                <div className="flex items-baseline gap-1">

                  <span className="text-2xl font-bold tracking-tight text-slate-900">
                    {item.value}
                  </span>

                  {item.value !== "—" && item.unit && (
                    <span className="text-sm text-slate-500">
                      {item.unit}
                    </span>
                  )}

                </div>

                <p className="text-xs text-slate-500">
                  {item.description}
                </p>

              </CardContent>
            </Card>
          )
        })}

      </div>
    </div>
  )
}