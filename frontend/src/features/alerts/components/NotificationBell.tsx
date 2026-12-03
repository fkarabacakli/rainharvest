import { Bell } from "lucide-react"
import { Link } from "react-router-dom"

import { useAlerts } from "@/hooks/useAlerts"

import {
  isAlertActive,
  isAlertAcknowledged,
} from "@/features/alerts/utils/alert.utils"

export default function NotificationBell() {
  const alertsQuery = useAlerts()

  const unreadCount = (
    alertsQuery.data ?? []
  ).filter(
    (alert) =>
      isAlertActive(alert) &&
      !isAlertAcknowledged(alert)
  ).length

  const hasUnread =
    alertsQuery.isSuccess &&
    unreadCount > 0

  return (
    <Link
      to="/alerts"
      aria-label={
        alertsQuery.isError
          ? "Alerts unavailable"
          : alertsQuery.isLoading
            ? "Loading alerts"
            : `Alerts, ${unreadCount} active unacknowledged alerts`
      }
      title={
        alertsQuery.isError
          ? "Unable to load alerts"
          : "View alerts"
      }
      className="relative flex size-10 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100"
    >
      <Bell className="size-5" />

      {hasUnread && (
        <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
          {unreadCount > 99
            ? "99+"
            : unreadCount}
        </span>
      )}
    </Link>
  )
}