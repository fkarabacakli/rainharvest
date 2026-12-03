import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"

import {
  formatChartTime,
  formatFullDate,
} from "@/features/analytics/utils/analytics.utils"

import type {
  AnalyticsChartPoint,
  AnalyticsRange,
} from "@/types/analytics.types"

type SensorMetric =
  | "tankLevel"
  | "soilMoisture"
  | "ph"
  | "turbidity"
  | "temperature"
  | "flowRate"
  | "totalWater"
  | "rssi"

interface SensorHistoryChartProps {
  title: string
  description: string
  data: AnalyticsChartPoint[]
  dataKey: SensorMetric
  range: AnalyticsRange
  color: string
  unit?: string
  domain?: [number, number]
}

export default function SensorHistoryChart({
  title,
  description,
  data,
  dataKey,
  range,
  color,
  unit = "",
  domain,
}: SensorHistoryChartProps) {
  const gradientId = `gradient-${dataKey}`

  const hasData = data.some(
    (point) =>
      point[dataKey] !== null &&
      Number.isFinite(point[dataKey])
  )

  return (
    <Card className="min-w-0">

      <CardHeader>
        <CardTitle className="text-base">
          {title}
        </CardTitle>

        <CardDescription>
          {description}
        </CardDescription>
      </CardHeader>

      <CardContent>

        {!hasData ? (
          <div className="flex h-70 items-center justify-center text-sm text-slate-500">
            No historical data available.
          </div>
        ) : (
          <div className="h-70 w-full min-w-0">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <AreaChart
                data={data}
                margin={{
                  top: 10,
                  right: 12,
                  left: 0,
                  bottom: 5,
                }}
              >
                <defs>
                  <linearGradient
                    id={gradientId}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor={color}
                      stopOpacity={0.25}
                    />

                    <stop
                      offset="95%"
                      stopColor={color}
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e2e8f0"
                  vertical={false}
                />

                <XAxis
                  dataKey="timestamp"
                  type="number"
                  scale="time"
                  domain={["dataMin", "dataMax"]}
                  tickFormatter={(value) =>
                    formatChartTime(
                      Number(value),
                      range
                    )
                  }
                  tick={{
                    fontSize: 11,
                    fill: "#64748b",
                  }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={30}
                />

                <YAxis
                  domain={domain ?? ["auto", "auto"]}
                  tick={{
                    fontSize: 11,
                    fill: "#64748b",
                  }}
                  axisLine={false}
                  tickLine={false}
                  width={50}
                  tickFormatter={(value) =>
                    `${Number(value).toFixed(1)}`
                  }
                />

                <Tooltip
                  labelFormatter={(value) =>
                    formatFullDate(Number(value))
                  }
                  formatter={(value) => [
                    `${Number(value).toFixed(2)} ${unit}`.trim(),
                    title,
                  ]}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />

                <Area
                  type="linear"
                  dataKey={dataKey}
                  stroke={color}
                  strokeWidth={2}
                  fill={`url(#${gradientId})`}
                  connectNulls={false}
                  isAnimationActive={false}
                  activeDot={{
                    r: 4,
                    strokeWidth: 2,
                  }}
                />

              </AreaChart>
            </ResponsiveContainer>

          </div>
        )}

      </CardContent>
    </Card>
  )
}