import {
  BellRing,
  CircleAlert,
  Bell,
  CheckCircle2,
} from "lucide-react"

import {
  Card,
  CardContent,
} from "@/components/ui/card"

import {
  calculateAlertStats,
} from "@/features/alerts/utils/alert.utils"

import type { Alert } from "@/types/alert.types"

interface AlertStatsProps {
  alerts: Alert[]
}

export default function AlertStats({
  alerts,
}: AlertStatsProps) {
  const stats = calculateAlertStats(alerts)

  const items = [
    {
      title: "Active Alerts",
      value: stats.active,
      description: "Currently active alerts",
      icon: BellRing,
      color: "text-amber-600",
      background: "bg-amber-50",
    },
    {
      title: "Critical Alerts",
      value: stats.critical,
      description: "Active critical alerts",
      icon: CircleAlert,
      color: "text-red-600",
      background: "bg-red-50",
    },
    {
      title: "Unacknowledged",
      value: stats.unacknowledged,
      description: "Active alerts awaiting acknowledgment",
      icon: Bell,
      color: "text-blue-600",
      background: "bg-blue-50",
    },
    {
      title: "Resolved Alerts",
      value: stats.resolved,
      description: "Resolved alerts in loaded history",
      icon: CheckCircle2,
      color: "text-emerald-600",
      background: "bg-emerald-50",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon

        return (
          <Card key={item.title}>
            <CardContent className="space-y-4 p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-500">
                  {item.title}
                </p>

                <div
                  className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${item.background}`}
                >
                  <Icon
                    className={`size-5 ${item.color}`}
                  />
                </div>
              </div>

              <p className="text-3xl font-bold tracking-tight text-slate-900">
                {item.value}
              </p>

              <p className="text-xs text-slate-500">
                {item.description}
              </p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}