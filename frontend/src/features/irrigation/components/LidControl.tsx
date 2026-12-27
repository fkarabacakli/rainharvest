import { useState } from "react"

import {
  AlertCircle,
  Container,
  LoaderCircle,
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

import { useCreateCommand } from "@/hooks/useCommands"

import CommandResult from "./CommandResult"

import type {
  Device,
  LidState,
} from "@/types/device.types"

type LidAction = "lid_open" | "lid_close"

const LID_STATES: Record<
  LidState,
  { label: string; hint: string; color: string }
> = {
  open: {
    label: "Open",
    hint: "Set by the last command, not measured.",
    color: "bg-emerald-50 text-emerald-700",
  },
  closed: {
    label: "Closed",
    hint: "Set by the last command, not measured.",
    color: "bg-slate-200 text-slate-700",
  },
  moving: {
    label: "Moving",
    hint: "The lid is on its way.",
    color: "bg-blue-50 text-blue-700",
  },
  unknown: {
    label: "Unknown",
    hint: "No lid command since the board started. Open or close it once to know.",
    color: "bg-amber-50 text-amber-700",
  },
}

interface LidControlProps {
  device: Device
  canControl: boolean
}

export default function LidControl({
  device,
  canControl,
}: LidControlProps) {
  const [pendingAction, setPendingAction] =
    useState<LidAction | null>(null)

  const createCommand = useCreateCommand()

  const lid = device.actuators?.lid

  // Only devices that report a lid have one
  if (!lid) return null

  const state = LID_STATES[lid]

  const canMove =
    canControl &&
    device.isOnline &&
    lid !== "moving" &&
    !createCommand.isPending

  function choose(action: LidAction) {
    createCommand.reset()
    setPendingAction(action)
  }

  function confirm() {
    if (!pendingAction || !canMove) return

    createCommand.mutate(
      {
        deviceId: device.id,
        data: { action: pendingAction },
      },
      { onSettled: () => setPendingAction(null) }
    )
  }

  const verb =
    pendingAction === "lid_close" ? "Close" : "Open"

  return (
    <Card>
      <CardContent className="space-y-5 p-5">

        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-teal-50">
            <Container className="size-5 text-teal-600" />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Tank Lid
            </h2>

            <p className="text-xs text-slate-500">
              Moves only when you ask
            </p>
          </div>
        </div>

        {!device.isOnline && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            Device is offline. Commands are unavailable.
          </div>
        )}

        <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-3">
          <div>
            <p className="text-sm font-medium text-slate-700">
              {device.isOnline
                ? "Current position"
                : "Last known position"}
            </p>

            <p className="text-xs text-slate-500">
              {state.hint}
            </p>
          </div>

          <span
            className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${state.color}`}
          >
            {state.label}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            disabled={!canMove}
            onClick={() => choose("lid_open")}
          >
            Open Lid
          </Button>

          <Button
            variant="outline"
            disabled={!canMove}
            onClick={() => choose("lid_close")}
          >
            Close Lid
          </Button>
        </div>

        {createCommand.data && (
          <CommandResult command={createCommand.data} />
        )}

        {createCommand.isError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />

            <p>
              Unable to confirm command submission.
              Check command history before retrying.
            </p>
          </div>
        )}

        <Dialog
          open={pendingAction !== null}
          onOpenChange={(open) => {
            if (!open && !createCommand.isPending) {
              setPendingAction(null)
            }
          }}
        >
          <DialogContent className="sm:max-w-md">

            <DialogHeader>
              <DialogTitle>{verb} the tank lid?</DialogTitle>

              <DialogDescription>
                The lid of {device.name} will move. Make sure
                nobody has their hands near it.
              </DialogDescription>
            </DialogHeader>

            <DialogFooter>
              <Button
                variant="outline"
                disabled={createCommand.isPending}
                onClick={() => setPendingAction(null)}
              >
                Cancel
              </Button>

              <Button
                className="bg-teal-600 text-white hover:bg-teal-700"
                disabled={!canMove}
                onClick={confirm}
              >
                {createCommand.isPending && (
                  <LoaderCircle className="mr-2 size-4 animate-spin" />
                )}

                {verb} Lid
              </Button>
            </DialogFooter>

          </DialogContent>
        </Dialog>

      </CardContent>
    </Card>
  )
}
