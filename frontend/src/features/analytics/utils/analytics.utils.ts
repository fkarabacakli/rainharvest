import type {
  AggregatePoint,
  AnalyticsBucket,
  AnalyticsRange,
  AnalyticsChartPoint,
  AnalyticsSummaryData,
} from "@/types/analytics.types"

export const ANALYTICS_RANGES: {
  label: string
  value: AnalyticsRange
  hours: number
  bucket: AnalyticsBucket
}[] = [
  {
    label: "1 Hour",
    value: "1h",
    hours: 1,
    bucket: "1m",
  },
  {
    label: "6 Hours",
    value: "6h",
    hours: 6,
    bucket: "15m",
  },
  {
    label: "24 Hours",
    value: "24h",
    hours: 24,
    bucket: "15m",
  },
  {
    label: "7 Days",
    value: "7d",
    hours: 168,
    bucket: "1h",
  },
]

export function getAnalyticsDateRange(
  range: AnalyticsRange,
  now: Date = new Date()
) {
  const selectedRange =
    ANALYTICS_RANGES.find(
      (item) => item.value === range
    ) ?? ANALYTICS_RANGES[0]

  const to = new Date(now)

  const from = new Date(
    to.getTime() -
      selectedRange.hours * 60 * 60 * 1000
  )

  return {
    from: from.toISOString(),
    to: to.toISOString(),
    bucket: selectedRange.bucket,
  }
}

export function transformAnalyticsPoints(
  points: AggregatePoint[]
): AnalyticsChartPoint[] {
  return points
    .map((point) => ({
      time: point.time,
      timestamp: new Date(point.time).getTime(),
      samples: Number(point.samples),

      tankLevel: Number(point.levelPct.avg),
      tankMin: Number(point.levelPct.min),
      tankMax: Number(point.levelPct.max),

      soilMoisture: Number(point.soilPct.avg),
      soilMin: Number(point.soilPct.min),
      soilMax: Number(point.soilPct.max),

      ph: Number(point.ph.avg),
      phMin: Number(point.ph.min),
      phMax: Number(point.ph.max),

      turbidity: Number(point.turbidityNtu.avg),
      turbidityMin: Number(point.turbidityNtu.min),
      turbidityMax: Number(point.turbidityNtu.max),

      temperature:
        point.waterTempCAvg === null
          ? null
          : Number(point.waterTempCAvg),

      flowRate: Number(point.flowLpmAvg),
      maxFlowRate: Number(point.flowLpmMax),
      totalWater: Number(point.flowTotalLMax),

      raining: point.raining,
      rssi: Number(point.rssiAvg),
    }))
    .filter((point) =>
      Number.isFinite(point.timestamp)
    )
    .sort((a, b) => a.timestamp - b.timestamp)
}

function weightedAverage(
  points: AnalyticsChartPoint[],
  selector: (
    point: AnalyticsChartPoint
  ) => number | null
): number | null {
  let weightedSum = 0
  let totalWeight = 0

  for (const point of points) {
    const value = selector(point)

    if (
      value === null ||
      !Number.isFinite(value) ||
      !Number.isFinite(point.samples) ||
      point.samples <= 0
    ) {
      continue
    }

    weightedSum += value * point.samples
    totalWeight += point.samples
  }

  return totalWeight > 0
    ? weightedSum / totalWeight
    : null
}

function calculateWaterUsed(
  points: AnalyticsChartPoint[]
): number | null {
  if (points.length < 2) {
    return null
  }

  let total = 0

  for (let i = 1; i < points.length; i++) {
    const previous = points[i - 1].totalWater
    const current = points[i].totalWater

    if (
      !Number.isFinite(previous) ||
      !Number.isFinite(current) ||
      previous < 0 ||
      current < 0
    ) {
      return null
    }

    const difference = current - previous

    if (difference < 0) {
      // Counter reset: exact consumption is unknown.
      return null
    }

    total += difference
  }

  return total
}

export function calculateAnalyticsSummary(
  points: AnalyticsChartPoint[]
): AnalyticsSummaryData {
  return {
    averageTankLevel: weightedAverage(
      points,
      (point) => point.tankLevel
    ),

    averageSoilMoisture: weightedAverage(
      points,
      (point) => point.soilMoisture
    ),

    averagePh: weightedAverage(
      points,
      (point) => point.ph
    ),

    averageTurbidity: weightedAverage(
      points,
      (point) => point.turbidity
    ),

    averageTemperature: weightedAverage(
      points,
      (point) => point.temperature
    ),

    averageFlowRate: weightedAverage(
      points,
      (point) => point.flowRate
    ),

    waterUsed: calculateWaterUsed(points),

    rainBuckets: points.filter(
      (point) => point.raining
    ).length,

    totalSamples: points.reduce(
      (total, point) =>
        total +
        (
          Number.isFinite(point.samples)
            ? point.samples
            : 0
        ),
      0
    ),

    totalPoints: points.length,
  }
}

export function formatAnalyticsValue(
  value: number | null,
  digits = 1
): string {
  if (
    value === null ||
    !Number.isFinite(value)
  ) {
    return "—"
  }

  return value.toFixed(digits)
}

export function formatChartTime(
  timestamp: number,
  range: AnalyticsRange
): string {
  const date = new Date(timestamp)

  if (range === "7d") {
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
    })
  }

  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function formatFullDate(
  timestamp: number
): string {
  return new Date(timestamp).toLocaleString(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  )
}