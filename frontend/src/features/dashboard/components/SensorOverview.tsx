import { useState } from "react"

import {
  Droplets,
  Sprout,
  FlaskConical,
  Waves,
  Thermometer,
  CloudRain,
  Gauge,
  GlassWater,
  LoaderCircle,
  AlertCircle,
} from "lucide-react"

import { useDevices, useDevice } from "@/hooks/useDevices"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import SensorCard from "./SensorCard"

function formatValue(
  value: number | string | null | undefined,
  digits = 1
): string {
  if (value === null || value === undefined) {
    return "—"
  }

  const number = Number(value)

  return Number.isFinite(number)
    ? number.toFixed(digits)
    : "—"
}

export default function SensorOverview() {
  const { data: devices = [] } = useDevices()

  const [selectedDevice, setSelectedDevice] = useState("")

  const deviceId = devices.some(
    (device) => device.id === selectedDevice
  )
    ? selectedDevice
    : devices[0]?.id ?? ""

  const {
    data,
    isLoading,
    isError,
  } = useDevice(deviceId)

  const reading = data?.latestReading

  return (
    <section className="space-y-4">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Sensor Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Latest measurements from your selected device.
          </p>
        </div>

        {devices.length > 0 && (
          <Select
            value={deviceId}
            onValueChange={setSelectedDevice}
          >
            <SelectTrigger className="w-48 bg-white">
              <SelectValue placeholder="Select device" />
            </SelectTrigger>

            <SelectContent>
              {devices.map((device) => (
                <SelectItem
                  key={device.id}
                  value={device.id}
                >
                  {device.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Empty Device State */}
      {devices.length === 0 && (
        <div className="rounded-xl border bg-white p-8 text-center text-sm text-slate-500">
          No accessible devices.
        </div>
      )}

      {/* Loading State */}
      {deviceId && isLoading && (
        <div className="flex items-center justify-center gap-3 py-12 text-slate-500">
          <LoaderCircle className="size-5 animate-spin text-teal-600" />
          Loading sensor data...
        </div>
      )}

      {/* Error State */}
      {isError && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle className="size-5" />
          Unable to load sensor measurements.
        </div>
      )}

      {/* Empty Reading State */}
      {deviceId && !isLoading && !isError && !reading && (
        <div className="rounded-xl border bg-white p-8 text-center text-sm text-slate-500">
          No sensor measurements available.
        </div>
      )}

      {/* Sensor Cards */}
      {!isError && reading && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              Last reading:{" "}
              {new Date(reading.receivedAt).toLocaleString()}
            </span>

            <span
              className={
                data?.device.isOnline
                  ? "font-medium text-emerald-600"
                  : "font-medium text-amber-600"
              }
            >
              {data?.device.isOnline
                ? "Device online"
                : "Device offline — last recorded data"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <SensorCard
              title="Tank Level"
              value={formatValue(reading.levelPct)}
              unit="%"
              description={`${formatValue(reading.levelCm)} cm water height`}
              icon={Droplets}
              iconColor="text-sky-600"
              iconBg="bg-sky-50"
              progress={Number(reading.levelPct)}
              progressColor="bg-sky-500"
            />

            <SensorCard
              title="Soil Moisture"
              value={formatValue(reading.soilPct)}
              unit="%"
              description="Current soil moisture"
              icon={Sprout}
              iconColor="text-green-600"
              iconBg="bg-green-50"
              progress={Number(reading.soilPct)}
              progressColor="bg-green-500"
            />

            <SensorCard
              title="Water pH"
              value={formatValue(reading.ph, 2)}
              description="Water acidity level"
              icon={FlaskConical}
              iconColor="text-teal-600"
              iconBg="bg-teal-50"
            />

            <SensorCard
              title="Turbidity"
              value={formatValue(reading.turbidityNtu)}
              unit="NTU"
              description="Water clarity measurement"
              icon={Waves}
              iconColor="text-amber-600"
              iconBg="bg-amber-50"
            />

            <SensorCard
              title="Water Temperature"
              value={formatValue(reading.waterTempC)}
              unit="°C"
              description="Current water temperature"
              icon={Thermometer}
              iconColor="text-orange-600"
              iconBg="bg-orange-50"
            />

            <SensorCard
              title="Rain Status"
              value={reading.raining ? "Raining" : "No Rain"}
              description="Rain sensor detection"
              icon={CloudRain}
              iconColor="text-blue-600"
              iconBg="bg-blue-50"
            />

            <SensorCard
              title="Flow Rate"
              value={formatValue(reading.flowLpm, 2)}
              unit="L/min"
              description="Current water flow"
              icon={Gauge}
              iconColor="text-cyan-600"
              iconBg="bg-cyan-50"
            />

            <SensorCard
              title="Total Water Used"
              value={formatValue(reading.flowTotalL)}
              unit="L"
              description="Recorded cumulative water usage"
              icon={GlassWater}
              iconColor="text-indigo-600"
              iconBg="bg-indigo-50"
            />

          </div>
        </>
      )}
    </section>
  )
}