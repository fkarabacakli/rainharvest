import { useState } from "react"
import { UserPlus, LoaderCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { useUsers } from "@/hooks/useUsers"
import { useAddSiteMember } from "@/hooks/useSites"

import type { SiteMember } from "@/types/site.types"

interface AddMemberDialogProps {
  siteId: string
  members: SiteMember[]
}

export default function AddMemberDialog({
  siteId,
  members,
}: AddMemberDialogProps) {
  const [open, setOpen] = useState(false)
  const [userId, setUserId] = useState("")

  const usersQuery = useUsers()
  const addMember = useAddSiteMember()

  const users = usersQuery.data ?? []

  const memberIds = new Set(
    members.map((member) => member.userId)
  )

  const availableUsers = users.filter(
    (user) =>
      user.role === "User" &&
      !memberIds.has(user.id)
  )

  const selectedUser = availableUsers.find(
    (user) => user.id === userId
  )

  function handleOpenChange(value: boolean) {
    if (addMember.isPending) return

    setOpen(value)

    if (!value) {
      setUserId("")
      addMember.reset()
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-teal-600 text-white hover:bg-teal-700">
          <UserPlus className="size-4" />
          Add Member
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add site member</DialogTitle>

          <DialogDescription>
            Grant a user access to this site and its
            connected devices.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault()

            if (!selectedUser || addMember.isPending) {
              return
            }

            addMember.mutate(
              { siteId, userId },
              {
                onSuccess: () => {
                  setOpen(false)
                  setUserId("")
                  addMember.reset()
                },
              }
            )
          }}
        >
          <div className="space-y-2">
            <Label>Select User</Label>

            <Select
              value={userId}
              onValueChange={setUserId}
              disabled={
                usersQuery.isLoading ||
                usersQuery.isError ||
                addMember.isPending ||
                availableUsers.length === 0
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose a user" />
              </SelectTrigger>

              <SelectContent>
                {availableUsers.map((user) => (
                  <SelectItem
                    key={user.id}
                    value={user.id}
                  >
                    {user.username}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {usersQuery.isLoading && (
            <p className="text-sm text-slate-500">
              Loading users...
            </p>
          )}

          {usersQuery.isError && (
            <p className="text-sm text-red-600">
              Unable to load users.
            </p>
          )}

          {!usersQuery.isLoading &&
            !usersQuery.isError &&
            availableUsers.length === 0 && (
              <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
                No available users to add.
              </p>
            )}

          {addMember.isError && (
            <p role="alert" className="text-sm text-red-600">
              Unable to add the member. Please try again.
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={addMember.isPending}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={
                !selectedUser ||
                usersQuery.isError ||
                usersQuery.isLoading ||
                addMember.isPending
              }
              className="bg-teal-600 text-white hover:bg-teal-700"
            >
              {addMember.isPending && (
                <LoaderCircle className="mr-2 size-4 animate-spin" />
              )}

              Add Member
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}