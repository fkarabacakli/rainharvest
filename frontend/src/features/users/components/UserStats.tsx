import {
  Users,
  ShieldCheck,
  UserRound,
} from "lucide-react"

import {
  Card,
  CardContent,
} from "@/components/ui/card"

import type { UserDto } from "@/types/user.types"

interface UserStatsProps {
  users: UserDto[]
}

export default function UserStats({
  users,
}: UserStatsProps) {
  const adminCount = users.filter(
    (user) => user.role === "Admin"
  ).length

  const regularUserCount = users.filter(
    (user) => user.role === "User"
  ).length

  const stats = [
    {
      title: "Total Users",
      value: users.length,
      description: "Registered accounts",
      icon: Users,
      color: "text-teal-600",
      background: "bg-teal-50",
    },
    {
      title: "Administrators",
      value: adminCount,
      description: "Full management access",
      icon: ShieldCheck,
      color: "text-violet-600",
      background: "bg-violet-50",
    },
    {
      title: "Regular Users",
      value: regularUserCount,
      description: "Site-based access",
      icon: UserRound,
      color: "text-blue-600",
      background: "bg-blue-50",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon

        return (
          <Card key={stat.title}>
            <CardContent className="space-y-4 p-5">

              <div className="flex items-center justify-between gap-3">

                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <div
                  className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${stat.background}`}
                >
                  <Icon
                    className={`size-5 ${stat.color}`}
                  />
                </div>

              </div>

              <p className="text-3xl font-bold tracking-tight text-slate-900">
                {stat.value}
              </p>

              <p className="text-xs text-slate-500">
                {stat.description}
              </p>

            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}