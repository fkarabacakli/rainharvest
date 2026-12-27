import { useEffect, useSyncExternalStore } from "react"

import {
  AlertTriangle,
  CheckCircle2,
  X,
} from "lucide-react"

import { Link } from "react-router-dom"

import { useDevices } from "@/hooks/useDevices"

import { getAlertTitle } from "@/features/alerts/utils/alert.utils"

import {
  clearAlertToasts,
  dismissAlertToast,
  getAlertToasts,
  subscribeToAlertToasts,
} from "@/features/alerts/utils/alertToasts"

const MAX_VISIBLE = 3

export default function AlertToaster() {
  const { data: devices = [] } = useDevices()

  const toasts = useSyncExternalStore(
    subscribeToAlertToasts,
    getAlertToasts
  )

  // The next user on this computer must not see them
  useEffect(() => clearAlertToasts, [])

  const hidden = toasts.length - MAX_VISIBLE

  // At the bottom, so they never cover the button that stops watering
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-40 space-y-3 sm:left-auto sm:right-6 sm:w-96"
    >
      {toasts.slice(0, MAX_VISIBLE).map((alert) => {
        const resolved = alert.resolvedAt !== null
        const Icon = resolved ? CheckCircle2 : AlertTriangle

        const color = resolved
          ? "border-emerald-200 text-emerald-600"
          : alert.severity === "Critical"
            ? "border-red-300 text-red-600"
            : "border-amber-300 text-amber-600"

        const name =
          devices.find((item) => item.id === alert.deviceId)
            ?.name ?? alert.deviceId

        return (
          <div
            key={alert.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-4 shadow-lg ${color}`}
          >
            <Icon className="mt-0.5 size-5 shrink-0" />

            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-sm font-semibold text-slate-900">
                {resolved ? "Resolved: " : ""}
                {getAlertTitle(alert.type)}
              </p>

              {!resolved && (
                <p className="text-sm text-slate-600">
                  {alert.message}
                </p>
              )}

              <Link
                to={`/devices/${encodeURIComponent(alert.deviceId)}`}
                className="text-sm font-medium text-teal-700 hover:underline"
                onClick={() => dismissAlertToast(alert.id)}
              >
                {name}
              </Link>
            </div>

            <button
              type="button"
              aria-label="Close notification"
              className="-m-2 rounded-lg p-2 text-slate-400 hover:text-slate-700"
              onClick={() => dismissAlertToast(alert.id)}
            >
              <X className="size-4" />
            </button>
          </div>
        )
      })}

      {hidden > 0 && (
        <Link
          to="/alerts"
          className="pointer-events-auto block rounded-xl border bg-white p-3 text-center text-sm font-medium text-teal-700 shadow-lg"
        >
          {hidden} more
        </Link>
      )}
    </div>
  )
}
