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

  levelPct: AggregateMetric | null
  soilPct: AggregateMetric | null

  airTempC: AggregateMetric | null
  airHumidityPct: AggregateMetric | null
  light1PctAvg: NumericValue | null
  light2PctAvg: NumericValue | null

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

  tankLevel: number | null
  tankMin: number | null
  tankMax: number | null

  soilMoisture: number | null
  soilMin: number | null
  soilMax: number | null

  airTemperature: number | null
  airHumidity: number | null
  light1: number | null
  light2: number | null

  rssi: number
}

export interface AnalyticsSummaryData {
  averageTankLevel: number | null
  averageSoilMoisture: number | null
  averageAirTemperature: number | null
  averageAirHumidity: number | null
  totalSamples: number
  totalPoints: number
}