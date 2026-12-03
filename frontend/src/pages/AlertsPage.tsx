import { useMemo, useState } from "react"

import {
  Bell,
  BellOff,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  SearchX,
} from "lucide-react"

import { Button } from "@/components/ui/button"

import { useAlerts } from "@/hooks/useAlerts"
import { useDevices } from "@/hooks/useDevices"

import AlertStats from "@/features/alerts/components/AlertStats"
import AlertFilters from "@/features/alerts/components/AlertFilters"
import AlertCard from "@/features/alerts/components/AlertCard"

import {
  sortAlerts,
  getAlertTitle,
  isAlertActive,
  isAlertAcknowledged,
} from "@/features/alerts/utils/alert.utils"

import type {
  AlertStatusFilter,
  AlertSeverityFilter,
  AlertAcknowledgmentFilter,
} from "@/types/alert.types"

export default function AlertsPage() {
  const alertsQuery = useAlerts()
  const devicesQuery = useDevices()

  const [search, setSearch] = useState("")

  const [status, setStatus] =
    useState<AlertStatusFilter>("all")

  const [severity, setSeverity] =
    useState<AlertSeverityFilter>("all")

  const [acknowledgment, setAcknowledgment] =
    useState<AlertAcknowledgmentFilter>("all")

  const alerts = alertsQuery.data

  const deviceNames = useMemo(
    () =>
      new Map(
        (devicesQuery.data ?? []).map(
          (device) => [
            device.id,
            device.name,
          ]
        )
      ),
    [devicesQuery.data]
  )

  const filteredAlerts = useMemo(() => {
    const searchValue =
      search.trim().toLowerCase()

    const filtered = (alerts ?? []).filter(
      (alert) => {
        const active = isAlertActive(alert)

        const acknowledged =
          isAlertAcknowledged(alert)

        const deviceName =
          deviceNames.get(alert.deviceId) ?? ""

        const matchesSearch = [
          alert.message,
          alert.deviceId,
          deviceName,
          getAlertTitle(alert.type),
          alert.type,
        ].some((value) =>
          value.toLowerCase().includes(
            searchValue
          )
        )

        const matchesStatus =
          status === "all" ||
          (status === "active" && active) ||
          (status === "resolved" && !active)

        const matchesSeverity =
          severity === "all" ||
          alert.severity === severity

        const matchesAcknowledgment =
          acknowledgment === "all" ||
          (
            acknowledgment === "acknowledged" &&
            acknowledged
          ) ||
          (
            acknowledgment === "unacknowledged" &&
            !acknowledged
          )

        return (
          matchesSearch &&
          matchesStatus &&
          matchesSeverity &&
          matchesAcknowledgment
        )
      }
    )

    return sortAlerts(filtered)
  }, [
    alerts,
    search,
    status,
    severity,
    acknowledgment,
    deviceNames,
  ])

  function resetFilters() {
    setSearch("")
    setStatus("all")
    setSeverity("all")
    setAcknowledgment("all")
  }

  function handleRefresh() {
    void alertsQuery.refetch()
    void devicesQuery.refetch()
  }

  const isRefreshing =
    alertsQuery.isFetching ||
    devicesQuery.isFetching

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Alerts & Notifications
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor device alerts, system warnings
            and resolved conditions.
          </p>
        </div>

        <Button
          variant="outline"
          className="gap-2"
          disabled={isRefreshing}
          onClick={handleRefresh}
        >
          <RefreshCw
            className={`size-4 ${
              isRefreshing ? "animate-spin" : ""
            }`}
          />

          Refresh
        </Button>

      </div>

      {alertsQuery.isLoading ? (
        <div className="flex min-h-64 items-center justify-center gap-3">

          <LoaderCircle className="size-7 animate-spin text-teal-600" />

          <p className="text-sm text-slate-500">
            Loading alerts...
          </p>

        </div>
      ) : alertsQuery.isError ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">

          <AlertCircle className="size-5" />

          <p className="flex-1 text-sm">
            Unable to load alerts.
          </p>

          <Button
            variant="outline"
            onClick={() => alertsQuery.refetch()}
          >
            Try again
          </Button>

        </div>
      ) : (
        <>

          <AlertStats alerts={alerts ?? []} />

          <AlertFilters
            search={search}
            status={status}
            severity={severity}
            acknowledgment={acknowledgment}
            onSearchChange={setSearch}
            onStatusChange={setStatus}
            onSeverityChange={setSeverity}
            onAcknowledgmentChange={
              setAcknowledgment
            }
            onReset={resetFilters}
          />

          <div className="flex items-center justify-between gap-3">

            <div className="flex items-center gap-2">

              <Bell className="size-5 text-slate-500" />

              <h2 className="font-semibold text-slate-900">
                Alert History
              </h2>

            </div>

            <span className="text-sm text-slate-500">
              {filteredAlerts.length} of{" "}
              {alerts?.length ?? 0} loaded alerts
            </span>

          </div>

          {(alerts?.length ?? 0) === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-white p-6">

              <div className="flex size-16 items-center justify-center rounded-full bg-emerald-50">

                <BellOff className="size-8 text-emerald-600" />

              </div>

              <h3 className="text-lg font-semibold text-slate-900">
                No alerts recorded
              </h3>

              <p className="max-w-md text-center text-sm text-slate-500">
                No alerts are currently available.
                New system warnings will appear here
                automatically.
              </p>

            </div>
          ) : filteredAlerts.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-white p-6">

              <SearchX className="size-12 text-slate-400" />

              <h3 className="font-semibold text-slate-900">
                No matching alerts
              </h3>

              <p className="text-sm text-slate-500">
                Try changing your search or filters.
              </p>

              <Button
                variant="outline"
                onClick={resetFilters}
              >
                Clear Filters
              </Button>

            </div>
          ) : (
            <div className="space-y-4">

              {filteredAlerts.map((alert) => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  deviceName={
                    deviceNames.get(alert.deviceId)
                  }
                />
              ))}

            </div>
          )}

        </>
      )}

    </div>
  )
}