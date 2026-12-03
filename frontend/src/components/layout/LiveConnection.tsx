import { useSignalR } from "@/hooks/useSignalR"
import { cn } from "@/lib/utils"

const statusConfig = {
  connected: {
    label: "Live",
    dot: "bg-emerald-500",
    style: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  connecting: {
    label: "Connecting",
    dot: "bg-blue-500 animate-pulse",
    style: "bg-blue-50 text-blue-700 border-blue-200",
  },
  reconnecting: {
    label: "Reconnecting",
    dot: "bg-amber-500 animate-pulse",
    style: "bg-amber-50 text-amber-700 border-amber-200",
  },
  disconnected: {
    label: "Disconnected",
    dot: "bg-red-500",
    style: "bg-red-50 text-red-700 border-red-200",
  },
}

export default function LiveConnection() {
  const { status } = useSignalR()
  const config = statusConfig[status]

  return (
    <div
      role="status"
      title={`Live connection: ${config.label}`}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium",
        config.style
      )}
    >
      <span
        className={cn(
          "size-2 rounded-full",
          config.dot
        )}
      />

      {config.label}
    </div>
  )
}