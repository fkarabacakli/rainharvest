import { Search, SlidersHorizontal } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import type {
  AlertStatusFilter,
  AlertSeverityFilter,
  AlertAcknowledgmentFilter,
} from "@/types/alert.types"

interface AlertFiltersProps {
  search: string
  status: AlertStatusFilter
  severity: AlertSeverityFilter
  acknowledgment: AlertAcknowledgmentFilter

  onSearchChange: (value: string) => void
  onStatusChange: (value: AlertStatusFilter) => void
  onSeverityChange: (value: AlertSeverityFilter) => void
  onAcknowledgmentChange: (
    value: AlertAcknowledgmentFilter
  ) => void

  onReset: () => void
}

export default function AlertFilters({
  search,
  status,
  severity,
  acknowledgment,
  onSearchChange,
  onStatusChange,
  onSeverityChange,
  onAcknowledgmentChange,
  onReset,
}: AlertFiltersProps) {
  return (
    <Card>
      <CardContent className="space-y-4 p-4">

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-slate-500" />

          <h2 className="text-sm font-semibold text-slate-700">
            Filter Alerts
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">

          <div className="relative">

            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

            <Input
              placeholder="Search alerts..."
              value={search}
              onChange={(event) =>
                onSearchChange(event.target.value)
              }
              className="pl-9"
              aria-label="Search alerts"
            />

          </div>

          <Select
            value={status}
            onValueChange={(value) =>
              onStatusChange(
                value as AlertStatusFilter
              )
            }
          >
            <SelectTrigger
              className="w-full"
              aria-label="Alert status"
            >
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">
                All Statuses
              </SelectItem>

              <SelectItem value="active">
                Active
              </SelectItem>

              <SelectItem value="resolved">
                Resolved
              </SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={severity}
            onValueChange={(value) =>
              onSeverityChange(
                value as AlertSeverityFilter
              )
            }
          >
            <SelectTrigger
              className="w-full"
              aria-label="Alert severity"
            >
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">
                All Severities
              </SelectItem>

              <SelectItem value="Warning">
                Warning
              </SelectItem>

              <SelectItem value="Critical">
                Critical
              </SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={acknowledgment}
            onValueChange={(value) =>
              onAcknowledgmentChange(
                value as AlertAcknowledgmentFilter
              )
            }
          >
            <SelectTrigger
              className="w-full"
              aria-label="Acknowledgment status"
            >
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">
                All Acknowledgments
              </SelectItem>

              <SelectItem value="acknowledged">
                Acknowledged
              </SelectItem>

              <SelectItem value="unacknowledged">
                Unacknowledged
              </SelectItem>
            </SelectContent>
          </Select>

        </div>

        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
          >
            Reset Filters
          </Button>
        </div>

      </CardContent>
    </Card>
  )
}