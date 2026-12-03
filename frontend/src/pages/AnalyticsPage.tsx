import { useMemo, useState } from "react"

import {
  LoaderCircle,
  AlertCircle,
  ChartNoAxesCombined,
  Database,
  Clock,
} from "lucide-react"

import { Button } from "@/components/ui/button"

import { useDevices } from "@/hooks/useDevices"
import { useAnalytics } from "@/hooks/useAnalytics"

import AnalyticsFilters from "@/features/analytics/components/AnalyticsFilters"
import AnalyticsSummary from "@/features/analytics/components/AnalyticsSummary"
import SensorHistoryChart from "@/features/analytics/components/SensorHistoryChart"
import WaterQualityChart from "@/features/analytics/components/WaterQualityChart"
import WaterUsageChart from "@/features/analytics/components/WaterUsageChart"
import ExportCsvButton from "@/features/analytics/components/ExportCsvButton"

import {
  getAnalyticsDateRange,
  transformAnalyticsPoints,
  calculateAnalyticsSummary,
  formatFullDate,
} from "@/features/analytics/utils/analytics.utils"

import type {
  AnalyticsRange,
} from "@/types/analytics.types"

export default function AnalyticsPage() {
  const [selectedDeviceId, setSelectedDeviceId] =
    useState("")

  const [range, setRange] =
    useState<AnalyticsRange>("1h")

  const [referenceTime, setReferenceTime] =
    useState(() => new Date())

  const devicesQuery = useDevices()

  const devices = devicesQuery.data ?? []

  const activeDeviceId = devices.some(
    (device) => device.id === selectedDeviceId
  )
    ? selectedDeviceId
    : devices[0]?.id ?? ""

  const dateRange = useMemo(
    () =>
      getAnalyticsDateRange(
        range,
        referenceTime
      ),
    [range, referenceTime]
  )

  const analyticsQuery = useAnalytics({
    deviceId: activeDeviceId,
    from: dateRange.from,
    to: dateRange.to,
    bucket: dateRange.bucket,
  })

  const chartData = useMemo(
    () =>
      transformAnalyticsPoints(
        analyticsQuery.data?.points ?? []
      ),
    [analyticsQuery.data]
  )

  const summary = useMemo(
    () => calculateAnalyticsSummary(chartData),
    [chartData]
  )

  const selectedDevice = devices.find(
    (device) => device.id === activeDeviceId
  )

  function handleDeviceChange(deviceId: string) {
    setSelectedDeviceId(deviceId)
    setReferenceTime(new Date())
  }

  function handleRangeChange(
    nextRange: AnalyticsRange
  ) {
    setRange(nextRange)
    setReferenceTime(new Date())
  }

  function handleRefresh() {
    setReferenceTime(new Date())
    void devicesQuery.refetch()
  }

  const isFetching =
    devicesQuery.isFetching ||
    analyticsQuery.isFetching

  const hasData =
    chartData.length > 0 &&
    analyticsQuery.isSuccess

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Analytics & Reports
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Analyze historical sensor readings,
            water quality and water consumption.
          </p>
        </div>

        <ExportCsvButton
          data={hasData ? chartData : []}
          deviceId={activeDeviceId}
          range={range}
        />

      </div>

      {devicesQuery.isLoading ? (
        <div className="flex min-h-64 items-center justify-center gap-3">

          <LoaderCircle className="size-7 animate-spin text-teal-600" />

          <p className="text-sm text-slate-500">
            Loading devices...
          </p>

        </div>
      ) : devicesQuery.isError ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">

          <AlertCircle className="size-5" />

          <p className="flex-1 text-sm">
            Unable to load devices.
          </p>

          <Button
            variant="outline"
            onClick={() => devicesQuery.refetch()}
          >
            Try again
          </Button>

        </div>
      ) : devices.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-white p-6">

          <ChartNoAxesCombined className="size-12 text-slate-400" />

          <h2 className="font-semibold text-slate-900">
            No devices available
          </h2>

          <p className="text-center text-sm text-slate-500">
            There are no accessible devices
            for historical analysis.
          </p>

        </div>
      ) : (
        <>

          <AnalyticsFilters
            devices={devices}
            selectedDeviceId={activeDeviceId}
            range={range}
            isFetching={isFetching}
            onDeviceChange={handleDeviceChange}
            onRangeChange={handleRangeChange}
            onRefresh={handleRefresh}
          />

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border bg-white p-4 text-xs text-slate-500">

            <div className="flex items-center gap-2">
              <Database className="size-4 text-teal-600" />

              <span>
                Device:{" "}
                <strong className="text-slate-700">
                  {selectedDevice?.name ??
                    activeDeviceId}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Clock className="size-4 text-teal-600" />

              <span>
                {formatFullDate(
                  new Date(dateRange.from).getTime()
                )}
                {" — "}
                {formatFullDate(
                  new Date(dateRange.to).getTime()
                )}
              </span>
            </div>

            <span>
              Aggregation:{" "}
              <strong className="text-slate-700">
                {dateRange.bucket}
              </strong>
            </span>

          </div>

          {analyticsQuery.isLoading ? (
            <div className="flex min-h-64 items-center justify-center gap-3">

              <LoaderCircle className="size-7 animate-spin text-teal-600" />

              <p className="text-sm text-slate-500">
                Loading historical readings...
              </p>

            </div>
          ) : analyticsQuery.isError ? (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">

              <AlertCircle className="size-5" />

              <p className="flex-1 text-sm">
                Unable to load historical readings.
                Try refreshing or selecting a shorter
                time range.
              </p>

              <Button
                variant="outline"
                onClick={() => analyticsQuery.refetch()}
              >
                Try again
              </Button>

            </div>
          ) : !hasData ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-white p-6">

              <Database className="size-12 text-slate-400" />

              <h2 className="font-semibold text-slate-900">
                No historical readings
              </h2>

              <p className="text-center text-sm text-slate-500">
                No sensor readings were recorded for
                this device during the selected period.
              </p>

            </div>
          ) : (
            <>

              <AnalyticsSummary summary={summary} />

              <section className="space-y-4">

                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Environmental Analysis
                  </h2>

                  <p className="text-sm text-slate-500">
                    Monitor tank water level and soil conditions
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                  <SensorHistoryChart
                    title="Tank Level History"
                    description="Average tank water level"
                    data={chartData}
                    dataKey="tankLevel"
                    range={range}
                    color="#0891b2"
                    unit="%"
                    domain={[0, 100]}
                  />

                  <SensorHistoryChart
                    title="Soil Moisture History"
                    description="Average soil moisture level"
                    data={chartData}
                    dataKey="soilMoisture"
                    range={range}
                    color="#16a34a"
                    unit="%"
                    domain={[0, 100]}
                  />

                </div>

              </section>

              <WaterQualityChart
                data={chartData}
                range={range}
              />

              <WaterUsageChart
                data={chartData}
                range={range}
              />

              <section className="space-y-4">

                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Device Connectivity
                  </h2>

                  <p className="text-sm text-slate-500">
                    Historical wireless signal strength
                  </p>
                </div>

                <SensorHistoryChart
                  title="Signal Strength History"
                  description="Average device RSSI over time"
                  data={chartData}
                  dataKey="rssi"
                  range={range}
                  color="#64748b"
                  unit="dBm"
                />

              </section>

            </>
          )}

        </>
      )}

    </div>
  )
}