import { useState } from "react"

import {
  Cpu,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  SearchX,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { useDevices } from "@/hooks/useDevices"

import DeviceStats from "@/features/devices/components/DeviceStats"
import DeviceCard from "@/features/devices/components/DeviceCard"

import DeviceFilters, {
  type DeviceStatusFilter,
} from "@/features/devices/components/DeviceFilters"

export default function DevicesPage() {
  const {
    data: devices = [],
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useDevices()

  const [search, setSearch] = useState("")

  const [status, setStatus] =
    useState<DeviceStatusFilter>("all")

  const filteredDevices = devices.filter((device) => {
    const searchValue = search.trim().toLowerCase()

    const matchesSearch =
      device.name.toLowerCase().includes(searchValue) ||
      device.id.toLowerCase().includes(searchValue)

    const matchesStatus =
      status === "all" ||
      (status === "online" && device.isOnline) ||
      (status === "offline" && !device.isOnline)

    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
            Devices
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor and manage your connected devices.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => void refetch()}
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
        <div className="flex min-h-60 flex-col items-center justify-center gap-3">
          <LoaderCircle className="size-8 animate-spin text-teal-600" />

          <p className="text-sm text-slate-500">
            Loading devices...
          </p>
        </div>
      )}

      {/* Error State */}
      {isError && (
        <div className="flex min-h-60 flex-col items-center justify-center gap-3 rounded-xl border border-red-200 bg-red-50 p-6">
          <AlertCircle className="size-8 text-red-500" />

          <h3 className="font-semibold text-red-700">
            Unable to load devices
          </h3>

          <p className="text-center text-sm text-red-600">
            Please check your connection and try again.
          </p>

          <Button
            variant="outline"
            onClick={() => void refetch()}
          >
            Try again
          </Button>
        </div>
      )}

      {/* Devices Content */}
      {!isLoading && !isError && (
        <>
          {/* Statistics */}
          <DeviceStats devices={devices} />

          {/* Search and Filters */}
          <DeviceFilters
            search={search}
            status={status}
            onSearchChange={setSearch}
            onStatusChange={setStatus}
          />

          {/* Results Count */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Showing {filteredDevices.length} of{" "}
              {devices.length} devices
            </p>
          </div>

          {/* No Registered Devices */}
          {devices.length === 0 && (
            <div className="flex min-h-60 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-6">
              <Cpu className="size-10 text-slate-400" />

              <h3 className="font-semibold text-slate-900">
                No devices available
              </h3>

              <p className="text-center text-sm text-slate-500">
                There are no devices accessible to your account.
              </p>
            </div>
          )}

          {/* No Matching Results */}
          {devices.length > 0 &&
            filteredDevices.length === 0 && (
              <div className="flex min-h-60 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-6">
                <SearchX className="size-10 text-slate-400" />

                <h3 className="font-semibold text-slate-900">
                  No matching devices
                </h3>

                <p className="text-sm text-slate-500">
                  Try changing your search or filters.
                </p>

                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch("")
                    setStatus("all")
                  }}
                >
                  Clear filters
                </Button>
              </div>
            )}

          {/* Device Cards */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 2xl:grid-cols-3">
            {filteredDevices.map((device) => (
              <DeviceCard
                key={device.id}
                device={device}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}