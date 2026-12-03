import { useState } from "react"
import { Pencil, LoaderCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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

import { useUpdateSite } from "@/hooks/useSites"
import type { Site } from "@/types/site.types"

interface EditSiteDialogProps {
  site: Site
}

export default function EditSiteDialog({
  site,
}: EditSiteDialogProps) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(site.name)

  const updateSite = useUpdateSite()

  function handleOpenChange(value: boolean) {
    if (updateSite.isPending) return

    if (value) {
      setName(site.name)
      updateSite.reset()
    }

    setOpen(value)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>

      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Pencil className="size-4" />
          Edit Site
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">

        <DialogHeader>
          <DialogTitle>Edit site</DialogTitle>

          <DialogDescription>
            Update the name of this RainHarvest site.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault()

            if (
              !name.trim() ||
              name.trim() === site.name ||
              updateSite.isPending
            ) {
              return
            }

            updateSite.mutate(
              {
                siteId: site.id,
                data: {
                  name: name.trim(),
                },
              },
              {
                onSuccess: () => {
                  setOpen(false)
                  updateSite.reset()
                },
              }
            )
          }}
        >

          <div className="space-y-2">
            <Label htmlFor="edit-site-name">
              Site Name
            </Label>

            <Input
              id="edit-site-name"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              disabled={updateSite.isPending}
              required
            />
          </div>

          {updateSite.isError && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              Unable to update the site. Please try again.
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={updateSite.isPending}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={
                !name.trim() ||
                name.trim() === site.name ||
                updateSite.isPending
              }
              className="bg-teal-600 text-white hover:bg-teal-700"
            >
              {updateSite.isPending && (
                <LoaderCircle className="mr-2 size-4 animate-spin" />
              )}

              Save Changes
            </Button>
          </DialogFooter>

        </form>
      </DialogContent>
    </Dialog>
  )
}