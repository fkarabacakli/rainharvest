import { useState } from "react"

import {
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

import SensorGrid from "./SensorGrid"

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

          <SensorGrid
            reading={reading}
            board={data?.device.board ?? null}
          />
        </>
      )}
    </section>
  )
}