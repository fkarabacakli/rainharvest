import { CalendarDays, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import {
  ANALYTICS_RANGES,
} from "@/features/analytics/utils/analytics.utils"

import type { Device } from "@/types/device.types"

import type {
  AnalyticsRange,
} from "@/types/analytics.types"

interface AnalyticsFiltersProps {
  devices: Device[]
  selectedDeviceId: string
  range: AnalyticsRange
  isFetching: boolean
  onDeviceChange: (deviceId: string) => void
  onRangeChange: (range: AnalyticsRange) => void
  onRefresh: () => void
}

export default function AnalyticsFilters({
  devices,
  selectedDeviceId,
  range,
  isFetching,
  onDeviceChange,
  onRangeChange,
  onRefresh,
}: AnalyticsFiltersProps) {
  return (
    <Card>
      <CardContent className="space-y-5 p-5">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-teal-50">
              <CalendarDays className="size-5 text-teal-600" />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Analytics Filters
              </h2>

              <p className="text-xs text-slate-500">
                Select a device and analysis period
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            disabled={isFetching || !selectedDeviceId}
            onClick={onRefresh}
          >
            <RefreshCw
              className={`size-4 ${
                isFetching ? "animate-spin" : ""
              }`}
            />

            Refresh
          </Button>

        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

          <div className="space-y-2">
            <Label htmlFor="analytics-device">
              Device
            </Label>

            <Select
              value={selectedDeviceId}
              onValueChange={onDeviceChange}
              disabled={devices.length === 0}
            >
              <SelectTrigger
                id="analytics-device"
                className="w-full"
              >
                <SelectValue placeholder="Select a device" />
              </SelectTrigger>

              <SelectContent>
                {devices.map((device) => (
                  <SelectItem
                    key={device.id}
                    value={device.id}
                  >
                    {device.name} ({device.id})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Time Range</Label>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ANALYTICS_RANGES.map((item) => (
                <Button
                  key={item.value}
                  variant={
                    range === item.value
                      ? "default"
                      : "outline"
                  }
                  className={
                    range === item.value
                      ? "bg-teal-600 text-white hover:bg-teal-700"
                      : ""
                  }
                  aria-pressed={range === item.value}
                  onClick={() =>
                    onRangeChange(item.value)
                  }
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>

        </div>

        <p className="text-xs text-slate-500">
          Historical readings are grouped automatically
          according to the selected time range.
          All chart times use your local timezone.
        </p>

      </CardContent>
    </Card>
  )
}