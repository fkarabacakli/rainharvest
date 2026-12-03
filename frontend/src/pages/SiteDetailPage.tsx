import { Link, useParams } from "react-router-dom"

import {
  ArrowLeft,
  MapPin,
  Cpu,
  Wifi,
  WifiOff,
  CalendarDays,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

import { useAuth } from "@/hooks/useAuth"
import { useSite } from "@/hooks/useSites"
import { useDevices } from "@/hooks/useDevices"

import DeviceCard from "@/features/devices/components/DeviceCard"
import EditSiteDialog from "@/features/sites/components/EditSiteDialog"
import AssignDeviceDialog from "@/features/sites/components/AssignDeviceDialog"

export default function SiteDetailPage() {
  const { siteId = "" } = useParams()
  const { isAdmin } = useAuth()

  const siteQuery = useSite(siteId)
  const devicesQuery = useDevices()

  const site = siteQuery.data?.site

  const devices = devicesQuery.data
    ? devicesQuery.data.filter(
        (device) => device.siteId === siteId
      )
    : siteQuery.data?.devices ?? []

  const onlineDevices = devices.filter(
    (device) => device.isOnline
  ).length

  const offlineDevices =
    devices.length - onlineDevices

  const isLoading =
    siteQuery.isLoading || devicesQuery.isLoading

  const isError =
    siteQuery.isError || devicesQuery.isError

  const isFetching =
    siteQuery.isFetching || devicesQuery.isFetching

  function refresh() {
    void siteQuery.refetch()
    void devicesQuery.refetch()
  }

  const stats = [
    {
      title: "Total Devices",
      value: devices.length,
      icon: Cpu,
      color: "text-sky-600",
      background: "bg-sky-100",
    },
    {
      title: "Online Devices",
      value: onlineDevices,
      icon: Wifi,
      color: "text-emerald-600",
      background: "bg-emerald-100",
    },
    {
      title: "Offline Devices",
      value: offlineDevices,
      icon: WifiOff,
      color: "text-red-600",
      background: "bg-red-100",
    },
  ]

  return (
    <div className="space-y-6">

      {/* Navigation */}
      <Button asChild variant="ghost" className="gap-2">
        <Link to="/sites">
          <ArrowLeft className="size-4" />
          Back to sites
        </Link>
      </Button>

      {/* Loading */}
      {isLoading && (
        <div className="flex min-h-60 flex-col items-center justify-center gap-3">
          <LoaderCircle className="size-8 animate-spin text-teal-600" />

          <p className="text-sm text-slate-500">
            Loading site details...
          </p>
        </div>
      )}

      {/* Error */}
      {!isLoading && (isError || !site) && (
        <div className="flex min-h-60 flex-col items-center justify-center gap-3 rounded-xl border border-red-200 bg-red-50 p-6">
          <AlertCircle className="size-8 text-red-500" />

          <h3 className="font-semibold text-red-700">
            Unable to load site
          </h3>

          <p className="text-center text-sm text-red-600">
            This site may be unavailable or inaccessible.
          </p>

          <Button
            variant="outline"
            onClick={refresh}
          >
            Try again
          </Button>
        </div>
      )}

      {!isLoading && !isError && site && (
        <>

          {/* Site Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">

            <div className="flex items-center gap-4">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-teal-100">
                <MapPin className="size-7 text-teal-700" />
              </div>

              <div className="min-w-0">
                <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
                  {site.name}
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Site overview and connected devices
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">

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

              {/* Admin Actions */}
              {isAdmin && (
                <>
                  <AssignDeviceDialog siteId={site.id} />

                  <EditSiteDialog site={site} />
                </>
              )}

            </div>
          </div>

          {/* Site Information */}
          <Card>
            <CardContent className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2">

              <div className="flex items-center gap-3">
                <MapPin className="size-5 shrink-0 text-slate-400" />

                <div className="min-w-0">
                  <p className="text-xs text-slate-500">
                    Site ID
                  </p>

                  <p className="break-all text-sm font-medium text-slate-900">
                    {site.id}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <CalendarDays className="size-5 text-slate-400" />

                <div>
                  <p className="text-xs text-slate-500">
                    Created At
                  </p>

                  <p className="text-sm font-medium text-slate-900">
                    {new Date(
                      site.createdAt
                    ).toLocaleString()}
                  </p>
                </div>
              </div>

            </CardContent>
          </Card>

          {/* Statistics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

            {stats.map((stat) => {
              const Icon = stat.icon

              return (
                <Card key={stat.title}>
                  <CardContent className="p-5">

                    <div className="flex items-center justify-between gap-3">

                      <p className="text-sm font-medium text-slate-500">
                        {stat.title}
                      </p>

                      <div
                        className={`flex size-11 items-center justify-center rounded-xl ${stat.background}`}
                      >
                        <Icon
                          className={`size-5 ${stat.color}`}
                        />
                      </div>

                    </div>

                    <p className="mt-3 text-3xl font-bold text-slate-900">
                      {stat.value}
                    </p>

                  </CardContent>
                </Card>
              )
            })}

          </div>

          {/* Connected Devices */}
          <div className="space-y-4">

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Connected Devices
              </h2>

              <p className="text-sm text-slate-500">
                Monitor all devices assigned to this site.
              </p>
            </div>

            {devices.length === 0 ? (
              <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-6">

                <Cpu className="size-10 text-slate-400" />

                <h3 className="font-semibold text-slate-900">
                  No connected devices
                </h3>

                <p className="text-center text-sm text-slate-500">
                  No devices have been assigned to this site.
                </p>

              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 2xl:grid-cols-3">

                {devices.map((device) => (
                  <DeviceCard
                    key={device.id}
                    device={device}
                  />
                ))}

              </div>
            )}

          </div>

        </>
      )}
    </div>
  )
}