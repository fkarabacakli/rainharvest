import { Search, X } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export type DeviceStatusFilter =
  | "all"
  | "online"
  | "offline"

interface DeviceFiltersProps {
  search: string
  status: DeviceStatusFilter
  onSearchChange: (value: string) => void
  onStatusChange: (value: DeviceStatusFilter) => void
}

export default function DeviceFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: DeviceFiltersProps) {
  const hasFilters = search !== "" || status !== "all"

  function clearFilters() {
    onSearchChange("")
    onStatusChange("all")
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">

      {/* Search */}
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

        <Input
          placeholder="Search devices..."
          aria-label="Search devices"
          value={search}
          onChange={(event) =>
            onSearchChange(event.target.value)
          }
          className="pl-9"
        />
      </div>

      {/* Status Filter */}
      <Select
        value={status}
        onValueChange={(value) =>
          onStatusChange(value as DeviceStatusFilter)
        }
      >
        <SelectTrigger
          className="w-full sm:w-45"
          aria-label="Filter by device status"
        >
          <SelectValue placeholder="All statuses" />
        </SelectTrigger>

        <SelectContent>
          <SelectItem value="all">
            All statuses
          </SelectItem>

          <SelectItem value="online">
            Online
          </SelectItem>

          <SelectItem value="offline">
            Offline
          </SelectItem>
        </SelectContent>
      </Select>

      {/* Clear Filters */}
      {hasFilters && (
        <Button
          variant="ghost"
          onClick={clearFilters}
          className="gap-2 text-slate-500"
        >
          <X className="size-4" />
          Clear
        </Button>
      )}
    </div>
  )
}