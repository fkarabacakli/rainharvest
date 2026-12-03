import { Search, RotateCcw } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export type UserRoleFilter =
  | "all"
  | "Admin"
  | "User"

interface UserFiltersProps {
  search: string
  role: UserRoleFilter
  onSearchChange: (value: string) => void
  onRoleChange: (value: UserRoleFilter) => void
  onReset: () => void
}

export default function UserFilters({
  search,
  role,
  onSearchChange,
  onRoleChange,
  onReset,
}: UserFiltersProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 md:flex-row md:items-center">

      <div className="relative flex-1">

        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

        <Input
          value={search}
          onChange={(event) =>
            onSearchChange(event.target.value)
          }
          placeholder="Search by username..."
          aria-label="Search users"
          className="pl-9"
        />

      </div>

      <Select
        value={role}
        onValueChange={(value) =>
          onRoleChange(value as UserRoleFilter)
        }
      >
        <SelectTrigger
          className="w-full md:w-45"
          aria-label="Filter by role"
        >
          <SelectValue placeholder="All roles" />
        </SelectTrigger>

        <SelectContent>
          <SelectItem value="all">
            All Roles
          </SelectItem>

          <SelectItem value="Admin">
            Administrators
          </SelectItem>

          <SelectItem value="User">
            Regular Users
          </SelectItem>
        </SelectContent>
      </Select>

      <Button
        variant="outline"
        onClick={onReset}
        disabled={search === "" && role === "all"}
      >
        <RotateCcw className="mr-2 size-4" />
        Reset
      </Button>

    </div>
  )
}