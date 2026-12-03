import {
  History,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { useCommands } from "@/hooks/useCommands"

import CommandStatusBadge from "@/features/irrigation/components/CommandStatusBadge"

interface CommandHistoryProps {
  deviceId: string
}

const actionLabels: Record<string, string> = {
  irrigate: "Start Irrigation",
  stop: "Stop Irrigation",
  pump_on: "Pump On",
  pump_off: "Pump Off",
  valve_open: "Open Valve",
  valve_close: "Close Valve",
}

const reasonLabels: Record<string, string> = {
  tank_empty: "Tank level too low",
  water_quality: "Unsafe water quality",
  valve_closed: "Water valve is closed",
  pump_running: "Pump is already running",
  busy: "Device is busy",
  invalid: "Invalid command",
  publish_failed: "Failed to deliver command to device",
}
export default function CommandHistory({
  deviceId,
}: CommandHistoryProps) {
  const commandsQuery = useCommands(deviceId)

  const commands = [
    ...(commandsQuery.data ?? []),
  ].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
  )

  return (
    <section className="space-y-4">

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Command History
          </h2>

          <p className="text-sm text-slate-500">
            Track manual and automatic device commands.
          </p>
        </div>

        <Button
          variant="outline"
          disabled={commandsQuery.isFetching}
          onClick={() => commandsQuery.refetch()}
        >
          <RefreshCw
            className={`size-4 ${
              commandsQuery.isFetching
                ? "animate-spin"
                : ""
            }`}
          />

          Refresh
        </Button>
      </div>

      {commandsQuery.isLoading && (
        <Card>
          <CardContent className="flex items-center justify-center gap-3 p-10">
            <LoaderCircle className="size-6 animate-spin text-teal-600" />

            <p className="text-sm text-slate-500">
              Loading commands...
            </p>
          </CardContent>
        </Card>
      )}

      {commandsQuery.isError && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle className="size-5 shrink-0" />

          <p className="flex-1 text-sm">
            Unable to load command history.
          </p>

          <Button
            variant="outline"
            onClick={() => commandsQuery.refetch()}
          >
            Try again
          </Button>
        </div>
      )}

      {!commandsQuery.isLoading &&
        !commandsQuery.isError &&
        commands.length === 0 && (
          <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-6">

            <History className="size-10 text-slate-400" />

            <h3 className="font-semibold text-slate-900">
              No commands yet
            </h3>

            <p className="text-center text-sm text-slate-500">
              Device commands will appear here once
              they have been submitted.
            </p>

          </div>
        )}

      {!commandsQuery.isLoading &&
        !commandsQuery.isError &&
        commands.length > 0 && (
          <Card>
            <CardContent className="overflow-x-auto p-4">

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Action</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Created At</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {commands.map((command) => (
                    <TableRow key={command.id}>

                      <TableCell className="font-medium">
                        {actionLabels[command.action] ??
                          command.action}
                      </TableCell>

                      <TableCell>
                        {command.source}
                      </TableCell>

                      <TableCell>
                        {command.durationS != null
                          ? `${command.durationS}s`
                          : "—"}
                      </TableCell>

                      <TableCell>
                        <CommandStatusBadge
                          status={command.status}
                        />
                      </TableCell>

                      <TableCell className="text-sm text-slate-500">
                        {command.statusReason
                          ? reasonLabels[command.statusReason] ??
                            command.statusReason
                          : command.reason ?? "—"}
                      </TableCell>

                      <TableCell className="whitespace-nowrap text-sm text-slate-500">
                        {new Date(
                          command.createdAt
                        ).toLocaleString()}
                      </TableCell>

                    </TableRow>
                  ))}
                </TableBody>
              </Table>

            </CardContent>
          </Card>
        )}

    </section>
  )
}