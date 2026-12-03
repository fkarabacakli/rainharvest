import { Users } from "lucide-react"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import UserRoleBadge from "./UserRoleBadge"

import type { UserDto } from "@/types/user.types"

interface UserTableProps {
  users: UserDto[]
  currentUserId?: string
}

export default function UserTable({
  users,
  currentUserId,
}: UserTableProps) {
  return (
    <Card>

      <CardHeader>
        <CardTitle className="text-base">
          Registered Users
        </CardTitle>

        <CardDescription>
          Manage registered RainHarvest accounts.
        </CardDescription>
      </CardHeader>

      <CardContent>

        {users.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center">

            <Users className="size-10 text-slate-300" />

            <p className="font-medium text-slate-700">
              No users found
            </p>

            <p className="text-sm text-slate-500">
              No accounts match your current filters.
            </p>

          </div>
        ) : (
          <div className="overflow-x-auto">

            <Table>

              <TableHeader>
                <TableRow>
                  <TableHead>Username</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Created At</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>

                {users.map((user) => (
                  <TableRow key={user.id}>

                    <TableCell>

                      <div className="flex items-center gap-3">

                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-teal-100 font-semibold text-teal-700">
                          {user.username
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <div className="flex items-center gap-2">

                            <p className="font-semibold text-slate-800">
                              {user.username}
                            </p>

                            {user.id === currentUserId && (
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                                You
                              </span>
                            )}

                          </div>

                          <p className="text-xs text-slate-400">
                            {user.id}
                          </p>

                        </div>

                      </div>

                    </TableCell>

                    <TableCell>
                      <UserRoleBadge role={user.role} />
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-sm text-slate-500">
                      {user.createdAt
                        ? new Date(
                            user.createdAt
                          ).toLocaleString("en-GB")
                        : "—"}
                    </TableCell>

                  </TableRow>
                ))}

              </TableBody>

            </Table>

          </div>
        )}

      </CardContent>

    </Card>
  )
}