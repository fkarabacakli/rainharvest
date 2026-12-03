import SensorHistoryChart from "./SensorHistoryChart"

import type {
  AnalyticsChartPoint,
  AnalyticsRange,
} from "@/types/analytics.types"

interface WaterQualityChartProps {
  data: AnalyticsChartPoint[]
  range: AnalyticsRange
}

export default function WaterQualityChart({
  data,
  range,
}: WaterQualityChartProps) {
  return (
    <section className="space-y-4">

      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Water Quality Analysis
        </h2>

        <p className="text-sm text-slate-500">
          Historical water quality and temperature readings
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        <SensorHistoryChart
          title="pH History"
          description="Average water pH over time"
          data={data}
          dataKey="ph"
          range={range}
          color="#7c3aed"
          domain={[0, 14]}
        />

        <SensorHistoryChart
          title="Turbidity History"
          description="Average water turbidity over time"
          data={data}
          dataKey="turbidity"
          range={range}
          color="#d97706"
          unit="NTU"
        />

        <SensorHistoryChart
          title="Water Temperature"
          description="Average water temperature over time"
          data={data}
          dataKey="temperature"
          range={range}
          color="#ea580c"
          unit="°C"
        />

      </div>

    </section>
  )
}