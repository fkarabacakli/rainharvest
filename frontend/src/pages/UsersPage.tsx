import { useState, useMemo } from "react"

import {
  RefreshCw,
  LoaderCircle,
  AlertCircle,
} from "lucide-react"

import { Button } from "@/components/ui/button"

import {
  Card,
  CardContent,
} from "@/components/ui/card"

import { useAuth } from "@/hooks/useAuth"
import { useUsers } from "@/hooks/useUsers"

import UserStats from "@/features/users/components/UserStats"
import UserTable from "@/features/users/components/UserTable"
import UserFilters from "@/features/users/components/UserFilters"
import CreateUserDialog from "@/features/users/components/CreateUserDialog"

import type {
  UserRoleFilter,
} from "@/features/users/components/UserFilters"

export default function UsersPage() {
  const { user, isAdmin } = useAuth()

  const [search, setSearch] = useState("")

  const [role, setRole] =
    useState<UserRoleFilter>("all")

  const usersQuery = useUsers()

  const users = usersQuery.data

  const filteredUsers = useMemo(() => {
    const searchValue = search.trim().toLowerCase()

    return (users ?? []).filter((item) => {
      const matchesSearch = item.username
        .toLowerCase()
        .includes(searchValue)

      const matchesRole =
        role === "all" || item.role === role

      return matchesSearch && matchesRole
    })
  }, [users, search, role])

  const handleReset = () => {
    setSearch("")
    setRole("all")
  }

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Users
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage user accounts and access permissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">

          <Button
            variant="outline"
            disabled={usersQuery.isFetching}
            onClick={() => usersQuery.refetch()}
          >
            <RefreshCw
              className={`mr-2 size-4 ${
                usersQuery.isFetching
                  ? "animate-spin"
                  : ""
              }`}
            />

            Refresh
          </Button>

          {isAdmin && <CreateUserDialog />}

        </div>

      </div>

      {/* Loading */}
      {usersQuery.isLoading && (
        <Card>
          <CardContent className="flex min-h-48 items-center justify-center gap-3 text-slate-500">

            <LoaderCircle className="size-5 animate-spin" />

            <span className="text-sm">
              Loading users...
            </span>

          </CardContent>
        </Card>
      )}

      {/* Error */}
      {usersQuery.isError && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 p-10 text-center">

            <AlertCircle className="size-9 text-red-500" />

            <h3 className="font-semibold text-slate-800">
              Unable to load users
            </h3>

            <p className="text-sm text-slate-500">
              User accounts could not be retrieved.
            </p>

            <Button
              variant="outline"
              onClick={() => usersQuery.refetch()}
            >
              Try Again
            </Button>

          </CardContent>
        </Card>
      )}

      {/* Users Content */}
      {!usersQuery.isLoading &&
        !usersQuery.isError &&
        users && (
          <>

            <UserStats users={users} />

            <UserFilters
              search={search}
              role={role}
              onSearchChange={setSearch}
              onRoleChange={setRole}
              onReset={handleReset}
            />

            <div className="flex items-center justify-between">

              <p className="text-sm text-slate-500">
                Showing {filteredUsers.length} of{" "}
                {users.length} users
              </p>

            </div>

            <UserTable
              users={filteredUsers}
              currentUserId={user?.id}
            />

          </>
        )}

    </div>
  )
}