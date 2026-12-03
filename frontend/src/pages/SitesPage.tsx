import { useState } from "react"

import {
  MapPin,
  Cpu,
  Wifi,
  Search,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"

import { useAuth } from "@/hooks/useAuth"
import { useSites } from "@/hooks/useSites"
import { useDevices } from "@/hooks/useDevices"

import SiteCard from "@/features/sites/components/SiteCard"
import CreateSiteDialog from "@/features/sites/components/CreateSiteDialog"

export default function SitesPage() {
  const { isAdmin } = useAuth()
  const [search, setSearch] = useState("")

  const sitesQuery = useSites()
  const devicesQuery = useDevices()

  const sites = sitesQuery.data ?? []
  const devices = devicesQuery.data ?? []

  const isLoading =
    sitesQuery.isLoading || devicesQuery.isLoading

  const isError =
    sitesQuery.isError || devicesQuery.isError

  const isFetching =
    sitesQuery.isFetching || devicesQuery.isFetching

  const siteIds = new Set(
    sites.map((site) => site.id)
  )

  const assignedDevices = devices.filter(
    (device) =>
      device.siteId !== null &&
      siteIds.has(device.siteId)
  )

  const onlineDevices = assignedDevices.filter(
    (device) => device.isOnline
  ).length

  const filteredSites = sites.filter((site) =>
    site.name
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  )

  function refresh() {
    void sitesQuery.refetch()
    void devicesQuery.refetch()
  }

  const stats = [
    {
      title: "Total Sites",
      value: sites.length,
      icon: MapPin,
      color: "text-teal-600",
      background: "bg-teal-100",
    },
    {
      title: "Assigned Devices",
      value: assignedDevices.length,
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
  ]

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
            Sites
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage locations and their connected devices.
          </p>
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

          {isAdmin && <CreateSiteDialog />}
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex min-h-60 flex-col items-center justify-center gap-3">
          <LoaderCircle className="size-8 animate-spin text-teal-600" />

          <p className="text-sm text-slate-500">
            Loading sites...
          </p>
        </div>
      )}

      {/* Error */}
      {!isLoading && isError && (
        <div className="flex min-h-60 flex-col items-center justify-center gap-3 rounded-xl border border-red-200 bg-red-50 p-6">
          <AlertCircle className="size-8 text-red-500" />

          <h3 className="font-semibold text-red-700">
            Unable to load sites
          </h3>

          <Button
            variant="outline"
            onClick={refresh}
          >
            Try again
          </Button>
        </div>
      )}

      {!isLoading && !isError && (
        <>

          {/* Statistics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {stats.map((stat) => {
              const Icon = stat.icon

              return (
                <Card key={stat.title}>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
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

          {/* Search */}
          <Card>
            <CardContent className="p-4">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

                <Input
                  placeholder="Search sites..."
                  className="pl-9"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                />
              </div>
            </CardContent>
          </Card>

          <p className="text-sm text-slate-500">
            Showing {filteredSites.length} of{" "}
            {sites.length} sites
          </p>

          {/* Empty State */}
          {filteredSites.length === 0 && (
            <div className="flex min-h-60 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-6">
              <MapPin className="size-10 text-slate-400" />

              <h3 className="font-semibold text-slate-900">
                {sites.length === 0
                  ? "No sites available"
                  : "No matching sites"}
              </h3>

              <p className="text-center text-sm text-slate-500">
                {sites.length === 0
                  ? "There are no sites accessible to your account."
                  : "Try changing your search."}
              </p>
            </div>
          )}

          {/* Site Cards */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 2xl:grid-cols-3">
            {filteredSites.map((site) => (
              <SiteCard
                key={site.id}
                site={site}
                devices={devices}
              />
            ))}
          </div>

        </>
      )}
    </div>
  )
}