import { useState } from "react"
import { Cpu, LoaderCircle } from "lucide-react"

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

import { useDevices } from "@/hooks/useDevices"
import {
  useSites,
  useAssignDevice,
} from "@/hooks/useSites"

interface AssignDeviceDialogProps {
  siteId: string
}

export default function AssignDeviceDialog({
  siteId,
}: AssignDeviceDialogProps) {
  const [open, setOpen] = useState(false)
  const [deviceId, setDeviceId] = useState("")

  const devicesQuery = useDevices()
  const sitesQuery = useSites()

  const devices = devicesQuery.data ?? []
  const sites = sitesQuery.data ?? []

  const assignDevice = useAssignDevice()

  const availableDevices = devices.filter(
    (device) => device.siteId !== siteId
  )

  const selectedDevice = availableDevices.find(
    (device) => device.id === deviceId
  )

  const currentSite = sites.find(
    (site) => site.id === selectedDevice?.siteId
  )

  const isLoading =
    devicesQuery.isLoading || sitesQuery.isLoading

  const isError =
    devicesQuery.isError || sitesQuery.isError

  function handleOpenChange(value: boolean) {
    if (assignDevice.isPending) return

    setOpen(value)

    if (!value) {
      setDeviceId("")
      assignDevice.reset()
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>

      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Cpu className="size-4" />
          Assign Device
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">

        <DialogHeader>
          <DialogTitle>Assign a device</DialogTitle>

          <DialogDescription>
            Select a device to connect to this site.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault()

            if (
              !selectedDevice ||
              assignDevice.isPending
            ) {
              return
            }

            assignDevice.mutate(
              { deviceId, siteId },
              {
                onSuccess: () => {
                  setOpen(false)
                  setDeviceId("")
                  assignDevice.reset()
                },
              }
            )
          }}
        >

          <div className="space-y-2">
            <Label>Select Device</Label>

            <Select
              value={deviceId}
              onValueChange={setDeviceId}
              disabled={
                isLoading ||
                isError ||
                assignDevice.isPending ||
                availableDevices.length === 0
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose a device" />
              </SelectTrigger>

              <SelectContent>
                {availableDevices.map((device) => (
                  <SelectItem
                    key={device.id}
                    value={device.id}
                  >
                    {device.name} ({device.id})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isLoading && (
            <p className="text-sm text-slate-500">
              Loading devices...
            </p>
          )}

          {isError && (
            <p className="text-sm text-red-600">
              Unable to load available devices.
            </p>
          )}

          {!isLoading &&
            !isError &&
            availableDevices.length === 0 && (
              <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
                No available devices to assign.
              </p>
            )}

          {selectedDevice?.siteId && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              This device is currently assigned to{" "}
              <strong>
                {currentSite?.name ??
                  selectedDevice.siteId}
              </strong>
              . Assigning it here will move it from
              its current site.
            </div>
          )}

          {assignDevice.isError && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              Unable to assign the device.
              Please try again.
            </p>
          )}

          <DialogFooter>

            <Button
              type="button"
              variant="outline"
              disabled={assignDevice.isPending}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={
                !selectedDevice ||
                isLoading ||
                isError ||
                assignDevice.isPending
              }
              className="bg-teal-600 text-white hover:bg-teal-700"
            >
              {assignDevice.isPending && (
                <LoaderCircle className="mr-2 size-4 animate-spin" />
              )}

              Assign Device
            </Button>

          </DialogFooter>

        </form>
      </DialogContent>
    </Dialog>
  )
}