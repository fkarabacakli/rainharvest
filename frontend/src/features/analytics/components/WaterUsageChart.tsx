import { Info } from "lucide-react"

import SensorHistoryChart from "./SensorHistoryChart"

import type {
  AnalyticsChartPoint,
  AnalyticsRange,
} from "@/types/analytics.types"

interface WaterUsageChartProps {
  data: AnalyticsChartPoint[]
  range: AnalyticsRange
}

export default function WaterUsageChart({
  data,
  range,
}: WaterUsageChartProps) {
  return (
    <section className="space-y-4">

      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Water Usage Analysis
        </h2>

        <p className="text-sm text-slate-500">
          Monitor water flow and cumulative consumption
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        <SensorHistoryChart
          title="Water Flow Rate"
          description="Average water flow per minute"
          data={data}
          dataKey="flowRate"
          range={range}
          color="#0891b2"
          unit="L/min"
        />

        <SensorHistoryChart
          title="Cumulative Water Usage"
          description="Recorded cumulative water counter"
          data={data}
          dataKey="totalWater"
          range={range}
          color="#2563eb"
          unit="L"
        />

      </div>

      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">

        <Info className="mt-0.5 size-5 shrink-0 text-blue-600" />

        <p className="text-sm leading-relaxed text-blue-800">
          Water usage represents water passing through
          the flow sensor. It does not represent the
          amount of rainwater collected in the tank.
          Counter resets may affect consumption estimates.
        </p>

      </div>

    </section>
  )
}