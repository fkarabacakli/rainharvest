import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react"

import { useCommands } from "@/hooks/useCommands"

import { describeOutcome } from "@/features/irrigation/utils/command.utils"

import type { Command } from "@/types/command.types"

const TONES = {
  pending: {
    icon: LoaderCircle,
    iconClass: "animate-spin",
    className: "bg-blue-50 text-blue-700",
  },
  success: {
    icon: CheckCircle2,
    iconClass: "",
    className: "bg-emerald-50 text-emerald-700",
  },
  warning: {
    icon: AlertTriangle,
    iconClass: "",
    className: "bg-amber-50 text-amber-800",
  },
  error: {
    icon: AlertCircle,
    iconClass: "",
    className: "bg-red-50 text-red-700",
  },
}

/** Follows a command the user just sent until the device has answered. */
export default function CommandResult({
  command,
}: {
  command: Command
}) {
  const commandsQuery = useCommands(command.deviceId)

  const latest =
    commandsQuery.data?.find((item) => item.id === command.id) ??
    command

  const outcome = describeOutcome(latest)
  const tone = TONES[outcome.tone]
  const Icon = tone.icon

  return (
    <div
      role="status"
      className={`flex items-start gap-2 rounded-lg p-3 text-sm ${tone.className}`}
    >
      <Icon
        className={`mt-0.5 size-4 shrink-0 ${tone.iconClass}`}
      />

      <p>{outcome.text}</p>
    </div>
  )
}
