import {
  Cpu,
  Wifi,
  WifiOff,
  MapPin,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react"

import DeviceStatus from "@/features/dashboard/components/DeviceStatus"
import SystemSummary from "@/features/dashboard/components/SystemSummary"
import SensorOverview from "@/features/dashboard/components/SensorOverview"

import { useAuth } from "@/hooks/useAuth"
import { useDevices } from "@/hooks/useDevices"
import { useSites } from "@/hooks/useSites"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function DashboardPage() {
  const { user } = useAuth()

  const devicesQuery = useDevices()
  const sitesQuery = useSites()

  const devices = devicesQuery.data ?? []
  const sites = sitesQuery.data

  const isLoading =
    devicesQuery.isLoading || sitesQuery.isLoading

  const isError =
    devicesQuery.isError || sitesQuery.isError

  const isFetching =
    devicesQuery.isFetching || sitesQuery.isFetching

  function refresh() {
    void devicesQuery.refetch()
    void sitesQuery.refetch()
  }

  const totalDevices = devices.length

  const onlineDevices = devices.filter(
    (device) => device.isOnline
  ).length

  const offlineDevices = totalDevices - onlineDevices

  const stats = [
    {
      title: "Total Devices",
      value: totalDevices,
      icon: Cpu,
      iconColor: "text-blue-600",
      iconBg: "bg-blue-50",
      description: "Registered devices",
    },
    {
      title: "Online Devices",
      value: onlineDevices,
      icon: Wifi,
      iconColor: "text-emerald-600",
      iconBg: "bg-emerald-50",
      description: "Currently connected",
    },
    {
      title: "Offline Devices",
      value: offlineDevices,
      icon: WifiOff,
      iconColor: "text-amber-600",
      iconBg: "bg-amber-50",
      description: "Disconnected devices",
    },
    {
      title: "Accessible Sites",
      value: sites?.length ?? user?.sites.length ?? 0,
      icon: MapPin,
      iconColor: "text-teal-600",
      iconBg: "bg-teal-50",
      description: "Available to your account",
    },
  ]

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Welcome back, {user?.username}. Monitor and manage
            your rainwater harvesting system.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={refresh}
          disabled={isFetching}
          className="gap-2"
        >
          <RefreshCw
            className={`size-4 ${
              isFetching ? "animate-spin" : ""
            }`}
          />
          Refresh
        </Button>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center gap-3 py-20 text-slate-500">
          <LoaderCircle className="size-6 animate-spin text-teal-600" />

          Loading dashboard data...
        </div>
      )}

      {/* Error State */}
      {!isLoading && isError && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
          <AlertCircle className="size-5" />

          <p className="flex-1 text-sm">
            Unable to load dashboard information.
          </p>

          <Button
            variant="outline"
            onClick={refresh}
          >
            Try again
          </Button>
        </div>
      )}

      {!isLoading && !isError && (
        <SystemSummary devices={devices} />
      )}

      {/* Statistics */}
      {!isLoading && !isError && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {stats.map((stat) => (
            <Card
              key={stat.title}
              className="border-slate-200 bg-white shadow-sm"
            >
              <CardContent className="p-5">

                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <div
                    className={`flex size-11 items-center justify-center rounded-xl ${stat.iconBg}`}
                  >
                    <stat.icon
                      className={`size-5 ${stat.iconColor}`}
                    />
                  </div>
                </div>

                <p className="mt-4 text-3xl font-bold text-slate-900">
                  {stat.value}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  {stat.description}
                </p>

              </CardContent>
            </Card>
          ))}

        </div>
      )}

      {/* Sensor Overview & Device Status */}
      {!isLoading && !isError && (
        <>
          <SensorOverview />
          <DeviceStatus />
        </>
      )}

    </div>
  )
}