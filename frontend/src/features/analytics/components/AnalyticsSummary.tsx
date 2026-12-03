import {
  Droplets,
  Sprout,
  FlaskConical,
  Waves,
  Thermometer,
  CloudRain,
  Database,
  Gauge,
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
      title: "Avg. pH",
      value: formatAnalyticsValue(
        summary.averagePh,
        2
      ),
      unit: "",
      icon: FlaskConical,
      color: "text-violet-600",
      background: "bg-violet-50",
      description: "Average water pH",
    },
    {
      title: "Estimated Water Used",
      value: formatAnalyticsValue(
        summary.waterUsed,
        2
      ),
      unit: "L",
      icon: Waves,
      color: "text-blue-600",
      background: "bg-blue-50",
      description: "Estimated from recorded counter changes",
    },
    {
      title: "Avg. Turbidity",
      value: formatAnalyticsValue(
        summary.averageTurbidity,
        2
      ),
      unit: "NTU",
      icon: Droplets,
      color: "text-amber-600",
      background: "bg-amber-50",
      description: "Average water turbidity",
    },
    {
      title: "Avg. Water Temperature",
      value: formatAnalyticsValue(
        summary.averageTemperature
      ),
      unit: "°C",
      icon: Thermometer,
      color: "text-orange-600",
      background: "bg-orange-50",
      description: "Estimated average water temperature",
    },
    {
      title: "Rain Detected",
      value: String(summary.rainBuckets),
      unit: "",
      icon: CloudRain,
      color: "text-sky-600",
      background: "bg-sky-50",
      description: "Data intervals with detected rain",
    },
    {
      title: "Avg. Flow Rate",
      value: formatAnalyticsValue(
        summary.averageFlowRate,
        2
      ),
      unit: "L/min",
      icon: Gauge,
      color: "text-teal-600",
      background: "bg-teal-50",
      description: "Average water flow rate",
    },
  ]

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

        {items.map((item) => {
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