import {
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  TimerOff,
} from "lucide-react"

import type {
  CommandStatus,
} from "@/types/command.types"

interface CommandStatusBadgeProps {
  status: CommandStatus
}

const statusConfig = {
  Sent: {
    icon: Send,
    className: "bg-blue-50 text-blue-700",
  },
  Accepted: {
    icon: Clock,
    className: "bg-amber-50 text-amber-700",
  },
  Completed: {
    icon: CheckCircle2,
    className: "bg-emerald-50 text-emerald-700",
  },
  Rejected: {
    icon: XCircle,
    className: "bg-red-50 text-red-700",
  },
  Expired: {
    icon: TimerOff,
    className: "bg-slate-100 text-slate-600",
  },
}

export default function CommandStatusBadge({
  status,
}: CommandStatusBadgeProps) {
  const config = statusConfig[status]

  if (!config) {
    return (
      <span className="text-sm text-slate-500">
        {status}
      </span>
    )
  }

  const Icon = config.icon

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${config.className}`}
    >
      <Icon className="size-3.5" />
      {status}
    </span>
  )
}