import {
  AlertTriangle,
  CircleAlert,
} from "lucide-react"

import type {
  AlertSeverity,
} from "@/types/alert.types"

interface AlertSeverityBadgeProps {
  severity: AlertSeverity
}

export default function AlertSeverityBadge({
  severity,
}: AlertSeverityBadgeProps) {
  const isCritical = severity === "Critical"

  const Icon = isCritical
    ? CircleAlert
    : AlertTriangle

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        isCritical
          ? "bg-red-50 text-red-700"
          : "bg-amber-50 text-amber-700"
      }`}
    >
      <Icon className="size-3.5" />

      {severity}
    </span>
  )
}