import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  LoaderCircle,
} from "lucide-react"

import { Link } from "react-router-dom"

import { useAlerts } from "@/hooks/useAlerts"

import {
  getAlertTitle,
  isAlertActive,
} from "@/features/alerts/utils/alert.utils"

import type { Alert } from "@/types/alert.types"
import type { Device } from "@/types/device.types"

interface Problem {
  key: string
  deviceId: string
  title: string
  advice: string
}

const SENSOR_NAMES: Record<string, string> = {
  soil: "Soil moisture sensor",
  water: "Tank level sensor",
  air: "Air sensor",
}

const OFFLINE_ADVICE =
  "Check its power and Wi-Fi. Watering cannot be started from here."

function findProblems(
  devices: Device[],
  alerts: Alert[]
): Problem[] {
  return devices.flatMap((device) => {
    const active = alerts.filter(
      (alert) =>
        alert.deviceId === device.id && isAlertActive(alert)
    )

    // One line per offline device; its other values are old
    if (!device.isOnline) {
      return device.lastSeenAt
        ? [
            {
              key: `${device.id}-offline`,
              deviceId: device.id,
              title: `${device.name} is offline`,
              advice: OFFLINE_ADVICE,
            },
          ]
        : []
    }

    const fromAlerts = active
      .filter((alert) => alert.type !== "DeviceOffline")
      .map((alert) => ({
        key: alert.id,
        deviceId: device.id,
        title: `${device.name}: ${getAlertTitle(alert.type)}`,
        advice: alert.message,
      }))

    const fromSensors = Object.entries(
      device.board?.sensors ?? {}
    )
      .filter(
        ([, sensor]) =>
          sensor.status === "fault" ||
          sensor.status === "uncalibrated"
      )
      .map(([name, sensor]) => ({
        key: `${device.id}-${name}`,
        deviceId: device.id,
        title: `${device.name}: ${SENSOR_NAMES[name] ?? name} ${
          sensor.status === "fault"
            ? "cannot be read"
            : "is not calibrated"
        }`,
        advice:
          sensor.status === "fault"
            ? "Check its wiring."
            : "Calibrate it on the board.",
      }))

    return [...fromAlerts, ...fromSensors]
  })
}

/** Answers "is anything wrong, and what should I do?" */
export default function SystemSummary({
  devices,
}: {
  devices: Device[]
}) {
  const alertsQuery = useAlerts()

  if (devices.length === 0) return null

  const problems = findProblems(
    devices,
    alertsQuery.data ?? []
  )

  const online = devices.filter((device) => device.isOnline)

  const watering = online.filter(
    (device) => device.actuators?.pumpOn
  )

  const waiting = devices.filter(
    (device) => !device.isOnline && !device.lastSeenAt
  )

  const details = [
    `${online.length} of ${devices.length} devices online`,
    watering.length > 0 &&
      `watering now: ${watering
        .map((device) => device.name)
        .join(", ")}`,
    waiting.length > 0 &&
      `never connected: ${waiting
        .map((device) => device.name)
        .join(", ")}`,
  ]
    .filter(Boolean)
    .join(" · ")

  // "All good" only when everything it depends on is known
  const view =
    problems.length > 0
      ? {
          icon: AlertTriangle,
          iconClass: "text-amber-600",
          className: "border-amber-300 bg-amber-50",
          title:
            problems.length === 1
              ? "1 thing needs your attention"
              : `${problems.length} things need your attention`,
        }
      : alertsQuery.isLoading
        ? {
            icon: LoaderCircle,
            iconClass: "animate-spin text-slate-500",
            className: "border-slate-200 bg-white",
            title: "Checking your system...",
          }
        : alertsQuery.isError
          ? {
              icon: CircleHelp,
              iconClass: "text-slate-500",
              className: "border-slate-200 bg-white",
              title: "Alerts could not be checked",
            }
          : online.length === 0
            ? {
                icon: CircleHelp,
                iconClass: "text-slate-500",
                className: "border-slate-200 bg-white",
                title: "No device has connected yet",
              }
            : {
                icon: CheckCircle2,
                iconClass: "text-emerald-600",
                className: "border-emerald-200 bg-emerald-50",
                title: "Everything is working",
              }

  const Icon = view.icon

  return (
    <section
      aria-label="System status"
      className={`space-y-4 rounded-xl border p-5 ${view.className}`}
    >
      <div className="flex items-start gap-3">
        <Icon
          className={`mt-0.5 size-6 shrink-0 ${view.iconClass}`}
        />

        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            {view.title}
          </h2>

          <p className="text-sm text-slate-600">{details}</p>
        </div>
      </div>

      {problems.length > 0 && (
        <ul className="space-y-2">
          {problems.map((problem) => (
            <li key={problem.key}>
              <Link
                to={`/devices/${encodeURIComponent(problem.deviceId)}`}
                className="flex items-center gap-3 rounded-lg bg-white p-3 hover:bg-slate-50"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {problem.title}
                  </p>

                  <p className="text-sm text-slate-600">
                    {problem.advice}
                  </p>
                </div>

                <ChevronRight className="size-4 shrink-0 text-slate-400" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
