import type { LucideIcon } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

interface SensorCardProps {
  title: string
  value: string | number
  unit?: string
  description: string
  icon: LucideIcon
  iconColor: string
  iconBg: string
  progress?: number
  progressColor?: string
}

export default function SensorCard({
  title,
  value,
  unit,
  description,
  icon: Icon,
  iconColor,
  iconBg,
  progress,
  progressColor = "bg-teal-500",
}: SensorCardProps) {
  const safeProgress =
    progress !== undefined && Number.isFinite(progress)
      ? Math.min(100, Math.max(0, progress))
      : undefined

  return (
    <Card className="border-slate-200 bg-white shadow-sm">
      <CardContent className="p-5">
        {/* Card Header */}
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <div
            className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
          >
            <Icon className={`size-5 ${iconColor}`} />
          </div>
        </div>

        {/* Sensor Value */}
        <div className="mt-4 flex items-baseline gap-1">
          <span className="text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </span>

          {unit && (
            <span className="text-sm font-medium text-slate-500">
              {unit}
            </span>
          )}
        </div>

        {/* Progress Bar */}
        {safeProgress !== undefined && (
          <div
            className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-label={title}
            aria-valuenow={safeProgress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${progressColor}`}
              style={{ width: `${safeProgress}%` }}
            />
          </div>
        )}

        {/* Description */}
        <p className="mt-3 text-xs text-slate-500">
          {description}
        </p>
      </CardContent>
    </Card>
  )
}