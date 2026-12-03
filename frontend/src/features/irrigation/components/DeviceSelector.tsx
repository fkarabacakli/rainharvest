import { Cpu, Wifi, WifiOff } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import type { Device } from "@/types/device.types"

interface DeviceSelectorProps {
  devices: Device[]
  selectedDeviceId: string
  onDeviceChange: (deviceId: string) => void
}

export default function DeviceSelector({
  devices,
  selectedDeviceId,
  onDeviceChange,
}: DeviceSelectorProps) {
  const selectedDevice = devices.find(
    (device) => device.id === selectedDeviceId
  )

  return (
    <Card>
      <CardContent className="p-5">

        <div className="flex flex-wrap items-end justify-between gap-4">

          <div className="w-full space-y-2 sm:max-w-sm">

            <Label>Select Device</Label>

            <Select
              value={selectedDeviceId}
              onValueChange={onDeviceChange}
              disabled={devices.length === 0}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose a device" />
              </SelectTrigger>

              <SelectContent>
                {devices.map((device) => (
                  <SelectItem
                    key={device.id}
                    value={device.id}
                  >
                    <Cpu className="size-4" />

                    {device.name} ({device.id})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

          </div>

          {selectedDevice && (
            <div
              className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium ${
                selectedDevice.isOnline
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {selectedDevice.isOnline ? (
                <Wifi className="size-4" />
              ) : (
                <WifiOff className="size-4" />
              )}

              {selectedDevice.isOnline
                ? "Device Online"
                : "Device Offline"}
            </div>
          )}

        </div>

      </CardContent>
    </Card>
  )
}