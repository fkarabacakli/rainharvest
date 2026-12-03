import {
  CircleAlert,
  CheckCircle2,
  CheckCheck,
} from "lucide-react"

import type {
  Alert,
} from "@/types/alert.types"

interface AlertStatusBadgeProps {
  alert: Alert
}

export default function AlertStatusBadge({
  alert,
}: AlertStatusBadgeProps) {
  const isResolved =
    alert.resolvedAt !== null

  const isAcknowledged =
    alert.acknowledgedAt !== null

  return (
    <div className="flex flex-wrap items-center gap-2">

      {isResolved ? (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">

          <CheckCircle2 className="size-3.5" />

          Resolved
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-medium text-orange-700">

          <CircleAlert className="size-3.5" />

          Active
        </span>
      )}

      {isAcknowledged && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">

          <CheckCheck className="size-3.5" />

          Acknowledged
        </span>
      )}

    </div>
  )
}