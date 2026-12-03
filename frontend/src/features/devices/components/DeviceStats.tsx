import { Cpu, Wifi, WifiOff } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"

import type { Device } from "@/types/device.types"

interface DeviceStatsProps {
  devices: Device[]
}

export default function DeviceStats({
  devices,
}: DeviceStatsProps) {
  const totalDevices = devices.length

  const onlineDevices = devices.filter(
    (device) => device.isOnline
  ).length

  const offlineDevices = totalDevices - onlineDevices

  const stats = [
    {
      title: "Total Devices",
      value: totalDevices,
      description: "Registered devices",
      icon: Cpu,
      iconColor: "text-sky-600",
      iconBg: "bg-sky-100",
    },
    {
      title: "Online Devices",
      value: onlineDevices,
      description: "Currently connected",
      icon: Wifi,
      iconColor: "text-emerald-600",
      iconBg: "bg-emerald-100",
    },
    {
      title: "Offline Devices",
      value: offlineDevices,
      description: "Currently disconnected",
      icon: WifiOff,
      iconColor: "text-red-600",
      iconBg: "bg-red-100",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon

        return (
          <Card key={stat.title}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {stat.value}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {stat.description}
                  </p>
                </div>

                <div
                  className={`flex size-11 items-center justify-center rounded-xl ${stat.iconBg}`}
                >
                  <Icon
                    className={`size-5 ${stat.iconColor}`}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}