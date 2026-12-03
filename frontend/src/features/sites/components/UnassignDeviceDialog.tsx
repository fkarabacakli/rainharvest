import { useState } from "react"
import { Unlink, LoaderCircle } from "lucide-react"

import { Button } from "@/components/ui/button"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import { useAssignDevice } from "@/hooks/useSites"
import type { Device } from "@/types/device.types"

interface UnassignDeviceDialogProps {
  device: Device
}

export default function UnassignDeviceDialog({
  device,
}: UnassignDeviceDialogProps) {
  const [open, setOpen] = useState(false)

  const unassignDevice = useAssignDevice()

  function handleOpenChange(value: boolean) {
    if (unassignDevice.isPending) return

    setOpen(value)

    if (!value) {
      unassignDevice.reset()
    }
  }

  function handleUnassign() {
    unassignDevice.mutate(
      {
        deviceId: device.id,
        siteId: null,
      },
      {
        onSuccess: () => {
          setOpen(false)
          unassignDevice.reset()
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="w-full gap-2 text-red-600 hover:bg-red-50 hover:text-red-700"
        >
          <Unlink className="size-4" />
          Unassign Device
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Unassign device?</DialogTitle>

          <DialogDescription>
            Remove {device.name} from its current site.
            The device itself will not be deleted.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          Users who access this device through the current
          site may lose access to it.
        </div>

        {unassignDevice.isError && (
          <p role="alert" className="text-sm text-red-600">
            Unable to unassign the device. Please try again.
          </p>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            disabled={unassignDevice.isPending}
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>

          <Button
            variant="destructive"
            disabled={unassignDevice.isPending}
            onClick={handleUnassign}
          >
            {unassignDevice.isPending && (
              <LoaderCircle className="mr-2 size-4 animate-spin" />
            )}

            Unassign Device
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}