import { ShieldCheck, UserRound } from "lucide-react"

import { Badge } from "@/components/ui/badge"

import type { UserRole } from "@/types/auth.types"

interface UserRoleBadgeProps {
  role: UserRole
}

export default function UserRoleBadge({
  role,
}: UserRoleBadgeProps) {
  const isAdmin = role === "Admin"

  const Icon = isAdmin ? ShieldCheck : UserRound

  return (
    <Badge
      variant="outline"
      className={
        isAdmin
          ? "gap-1.5 border-violet-200 bg-violet-50 text-violet-700"
          : "gap-1.5 border-blue-200 bg-blue-50 text-blue-700"
      }
    >
      <Icon className="size-3.5" />

      {isAdmin ? "Administrator" : "User"}
    </Badge>
  )
}