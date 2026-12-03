export type AnalyticsBucket = "1m" | "15m" | "1h"

export type AnalyticsRange = "1h" | "6h" | "24h" | "7d"

export type NumericValue = number | string

export interface AggregateMetric {
  avg: NumericValue
  min: NumericValue
  max: NumericValue
}

export interface AggregatePoint {
  time: string
  samples: NumericValue

  levelPct: AggregateMetric
  ph: AggregateMetric
  turbidityNtu: AggregateMetric
  soilPct: AggregateMetric

  waterTempCAvg: NumericValue | null

  flowLpmAvg: NumericValue
  flowLpmMax: NumericValue
  flowTotalLMax: NumericValue

  raining: boolean
  rssiAvg: NumericValue
}

export interface AggregateResponse {
  deviceId: string
  bucket: AnalyticsBucket
  from: string
  to: string
  points: AggregatePoint[]
}

export interface AnalyticsRequest {
  deviceId: string
  from: string
  to: string
  bucket: AnalyticsBucket
}

export interface AnalyticsChartPoint {
  time: string
  timestamp: number
  samples: number

  tankLevel: number
  tankMin: number
  tankMax: number

  soilMoisture: number
  soilMin: number
  soilMax: number

  ph: number
  phMin: number
  phMax: number

  turbidity: number
  turbidityMin: number
  turbidityMax: number

  temperature: number | null

  flowRate: number
  maxFlowRate: number
  totalWater: number

  raining: boolean
  rssi: number
}

export interface AnalyticsSummaryData {
  averageTankLevel: number | null
  averageSoilMoisture: number | null
  averagePh: number | null
  averageTurbidity: number | null
  averageTemperature: number | null
  averageFlowRate: number | null
  waterUsed: number | null
  rainBuckets: number
  totalSamples: number
  totalPoints: number
}