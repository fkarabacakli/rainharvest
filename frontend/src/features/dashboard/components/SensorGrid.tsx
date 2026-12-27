import {
  Droplets,
  Gauge,
  Lightbulb,
  Sprout,
  Sun,
  Thermometer,
  Wind,
} from "lucide-react"

import type {
  BoardStatus,
  Reading,
} from "@/types/device.types"

import SensorCard from "./SensorCard"

interface SensorGridProps {
  reading: Reading
  board: BoardStatus | null
}

type Value = number | string | null

function format(value: Value, digits = 1): string {
  return value === null ? "—" : Number(value).toFixed(digits)
}

function toProgress(value: Value): number | undefined {
  return value === null ? undefined : Number(value)
}

/** One card per sensor the device has; a missing sensor gets no card. */
export default function SensorGrid({
  reading,
  board,
}: SensorGridProps) {
  const sensors = board?.sensors ?? {}

  // A sensor that is there but unreadable keeps its card and says why.
  const has = (value: Value, sensor?: string) =>
    value !== null || (sensor !== undefined && sensor in sensors)

  const describe = (
    value: Value,
    sensor: string,
    description: string
  ) => {
    if (value !== null) return description

    return sensors[sensor]?.status === "uncalibrated"
      ? "Sensor is not calibrated yet"
      : "Sensor cannot be read"
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

      {has(reading.levelPct, "water") && (
        <SensorCard
          title="Tank Level"
          value={format(reading.levelPct)}
          unit={reading.levelPct === null ? undefined : "%"}
          description={describe(
            reading.levelPct,
            "water",
            "Current tank water level"
          )}
          icon={Droplets}
          iconColor="text-sky-600"
          iconBg="bg-sky-50"
          progress={toProgress(reading.levelPct)}
          progressColor="bg-sky-500"
        />
      )}

      {has(reading.soilPct, "soil") && (
        <SensorCard
          title="Soil Moisture"
          value={format(reading.soilPct)}
          unit={reading.soilPct === null ? undefined : "%"}
          description={describe(
            reading.soilPct,
            "soil",
            "Current soil moisture"
          )}
          icon={Sprout}
          iconColor="text-green-600"
          iconBg="bg-green-50"
          progress={toProgress(reading.soilPct)}
          progressColor="bg-green-500"
        />
      )}

      {has(reading.airTempC, "air") && (
        <SensorCard
          title="Air Temperature"
          value={format(reading.airTempC)}
          unit={reading.airTempC === null ? undefined : "°C"}
          description={describe(
            reading.airTempC,
            "air",
            "Current air temperature"
          )}
          icon={Thermometer}
          iconColor="text-orange-600"
          iconBg="bg-orange-50"
        />
      )}

      {has(reading.airHumidityPct, "air") && (
        <SensorCard
          title="Air Humidity"
          value={format(reading.airHumidityPct, 0)}
          unit={reading.airHumidityPct === null ? undefined : "%"}
          description={describe(
            reading.airHumidityPct,
            "air",
            "Current relative humidity"
          )}
          icon={Wind}
          iconColor="text-cyan-600"
          iconBg="bg-cyan-50"
        />
      )}

      {reading.light1Pct !== null && (
        <SensorCard
          title="Light Sensor 1"
          value={format(reading.light1Pct, 0)}
          unit="%"
          description="Share of the sensor's range"
          icon={Sun}
          iconColor="text-yellow-600"
          iconBg="bg-yellow-50"
          progress={toProgress(reading.light1Pct)}
          progressColor="bg-yellow-500"
        />
      )}

      {reading.light2Pct !== null && (
        <SensorCard
          title="Light Sensor 2"
          value={format(reading.light2Pct, 0)}
          unit="%"
          description="Share of the sensor's range"
          icon={Sun}
          iconColor="text-yellow-600"
          iconBg="bg-yellow-50"
          progress={toProgress(reading.light2Pct)}
          progressColor="bg-yellow-500"
        />
      )}

      {board && board.lamp !== null && (
        <SensorCard
          title="Streetlight"
          value={board.lamp ? "On" : "Off"}
          description="Switched by the board"
          icon={Lightbulb}
          iconColor="text-amber-600"
          iconBg="bg-amber-50"
        />
      )}

      {board && board.solarDeg !== null && (
        <SensorCard
          title="Solar Platform"
          value={format(board.solarDeg, 0)}
          unit="°"
          description="Commanded angle, not measured"
          icon={Gauge}
          iconColor="text-indigo-600"
          iconBg="bg-indigo-50"
        />
      )}

    </div>
  )
}
