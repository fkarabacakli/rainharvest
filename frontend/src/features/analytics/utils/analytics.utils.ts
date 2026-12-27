import type {
  AggregatePoint,
  AnalyticsBucket,
  AnalyticsRange,
  AnalyticsChartPoint,
  AnalyticsSummaryData,
  NumericValue,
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

// Number(null) is 0, which would chart a missing sensor as a real zero
function toNumber(
  value: NumericValue | null | undefined
): number | null {
  return value === null || value === undefined
    ? null
    : Number(value)
}

export function hasMetric(
  points: AnalyticsChartPoint[],
  key: keyof AnalyticsChartPoint
): boolean {
  return points.some((point) => point[key] !== null)
}

export function transformAnalyticsPoints(
  points: AggregatePoint[]
): AnalyticsChartPoint[] {
  return points
    .map((point) => ({
      time: point.time,
      timestamp: new Date(point.time).getTime(),
      samples: Number(point.samples),

      tankLevel: toNumber(point.levelPct?.avg),
      tankMin: toNumber(point.levelPct?.min),
      tankMax: toNumber(point.levelPct?.max),

      soilMoisture: toNumber(point.soilPct?.avg),
      soilMin: toNumber(point.soilPct?.min),
      soilMax: toNumber(point.soilPct?.max),

      airTemperature: toNumber(point.airTempC?.avg),
      airHumidity: toNumber(point.airHumidityPct?.avg),
      light1: toNumber(point.light1PctAvg),
      light2: toNumber(point.light2PctAvg),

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

    averageAirTemperature: weightedAverage(
      points,
      (point) => point.airTemperature
    ),

    averageAirHumidity: weightedAverage(
      points,
      (point) => point.airHumidity
    ),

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