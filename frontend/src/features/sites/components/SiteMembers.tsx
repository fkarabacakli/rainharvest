import { useState } from "react"

import {
  Users,
  UserRound,
  UserMinus,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import {
  useSiteMembers,
  useRemoveSiteMember,
} from "@/hooks/useSites"

import AddMemberDialog from "@/features/sites/components/AddMemberDialog"

import type { SiteMember } from "@/types/site.types"

interface SiteMembersProps {
  siteId: string
}

export default function SiteMembers({
  siteId,
}: SiteMembersProps) {
  const [selectedMember, setSelectedMember] =
    useState<SiteMember | null>(null)

  const membersQuery = useSiteMembers(siteId)
  const removeMember = useRemoveSiteMember()

  const members = membersQuery.data ?? []

  function closeDialog() {
    if (removeMember.isPending) return

    setSelectedMember(null)
    removeMember.reset()
  }

  function handleRemove() {
    if (!selectedMember || removeMember.isPending) {
      return
    }

    removeMember.mutate(
      {
        siteId,
        userId: selectedMember.userId,
      },
      {
        onSuccess: () => {
          setSelectedMember(null)
          removeMember.reset()
        },
      }
    )
  }

  return (
    <section className="space-y-4">

      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Site Members
          </h2>

          <p className="text-sm text-slate-500">
            Manage users who have access to this site.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => membersQuery.refetch()}
            disabled={membersQuery.isFetching}
          >
            <RefreshCw
              className={`size-4 ${
                membersQuery.isFetching
                  ? "animate-spin"
                  : ""
              }`}
            />
            Refresh
          </Button>

          {!membersQuery.isLoading &&
            !membersQuery.isError && (
              <AddMemberDialog
                siteId={siteId}
                members={members}
              />
            )}
        </div>
      </div>

      {/* Loading */}
      {membersQuery.isLoading && (
        <Card>
          <CardContent className="flex items-center justify-center gap-3 p-10">
            <LoaderCircle className="size-6 animate-spin text-teal-600" />

            <p className="text-sm text-slate-500">
              Loading members...
            </p>
          </CardContent>
        </Card>
      )}

      {/* Error */}
      {membersQuery.isError && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle className="size-5 shrink-0" />

          <p className="flex-1 text-sm">
            Unable to load site members.
          </p>

          <Button
            variant="outline"
            onClick={() => membersQuery.refetch()}
          >
            Try again
          </Button>
        </div>
      )}

      {/* Empty State */}
      {!membersQuery.isLoading &&
        !membersQuery.isError &&
        members.length === 0 && (
          <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-6">
            <Users className="size-9 text-slate-400" />

            <h3 className="font-semibold text-slate-900">
              No site members
            </h3>

            <p className="text-center text-sm text-slate-500">
              Add users to grant them access to this site.
            </p>
          </div>
        )}

      {/* Members List */}
      {!membersQuery.isLoading &&
        !membersQuery.isError &&
        members.length > 0 && (
          <Card>
            <CardContent className="space-y-3 p-5">

              <p className="text-sm text-slate-500">
                {members.length} site member(s)
              </p>

              {members.map((member) => (
                <div
                  key={member.userId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-teal-50">
                      <UserRound className="size-5 text-teal-600" />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">
                        {member.username}
                      </p>

                      <p className="text-xs text-slate-500">
                        Site member
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 text-red-600 hover:bg-red-50 hover:text-red-700"
                    onClick={() => {
                      removeMember.reset()
                      setSelectedMember(member)
                    }}
                  >
                    <UserMinus className="size-4" />
                    Remove
                  </Button>
                </div>
              ))}

            </CardContent>
          </Card>
        )}

      {/* Remove Confirmation */}
      <Dialog
        open={Boolean(selectedMember)}
        onOpenChange={(value) => {
          if (!value) closeDialog()
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove site member?</DialogTitle>

            <DialogDescription>
              {selectedMember?.username} will lose access
              granted through membership of this site.
              Their user account will not be deleted.
            </DialogDescription>
          </DialogHeader>

          {removeMember.isError && (
            <p role="alert" className="text-sm text-red-600">
              Unable to remove the member. Please try again.
            </p>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              disabled={removeMember.isPending}
              onClick={closeDialog}
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              disabled={
                !selectedMember ||
                removeMember.isPending
              }
              onClick={handleRemove}
            >
              {removeMember.isPending && (
                <LoaderCircle className="mr-2 size-4 animate-spin" />
              )}

              Remove Member
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </section>
  )
}