import { hasMetric } from "@/features/analytics/utils/analytics.utils"

import SensorHistoryChart from "./SensorHistoryChart"

import type {
  AnalyticsChartPoint,
  AnalyticsRange,
} from "@/types/analytics.types"

interface AirAndLightChartProps {
  data: AnalyticsChartPoint[]
  range: AnalyticsRange
}

const CHARTS = [
  {
    title: "Air Temperature History",
    description: "Average air temperature",
    dataKey: "airTemperature",
    color: "#ea580c",
    unit: "°C",
    domain: undefined,
  },
  {
    title: "Air Humidity History",
    description: "Average relative humidity",
    dataKey: "airHumidity",
    color: "#0891b2",
    unit: "%",
    domain: [0, 100],
  },
  {
    title: "Light Sensor 1 History",
    description: "Average share of the sensor's range",
    dataKey: "light1",
    color: "#ca8a04",
    unit: "%",
    domain: [0, 100],
  },
  {
    title: "Light Sensor 2 History",
    description: "Average share of the sensor's range",
    dataKey: "light2",
    color: "#a16207",
    unit: "%",
    domain: [0, 100],
  },
] satisfies {
  title: string
  description: string
  dataKey: keyof AnalyticsChartPoint
  color: string
  unit: string
  domain: [number, number] | undefined
}[]

export default function AirAndLightChart({
  data,
  range,
}: AirAndLightChartProps) {
  const charts = CHARTS.filter((chart) =>
    hasMetric(data, chart.dataKey)
  )

  if (charts.length === 0) return null

  return (
    <section className="space-y-4">

      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Air and Light Analysis
        </h2>

        <p className="text-sm text-slate-500">
          Historical air and light readings
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {charts.map((chart) => (
          <SensorHistoryChart
            key={chart.dataKey}
            {...chart}
            data={data}
            range={range}
          />
        ))}
      </div>

    </section>
  )
}
