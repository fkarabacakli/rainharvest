import { useState } from "react"
import { Plus, LoaderCircle } from "lucide-react"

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

import { useCreateSite } from "@/hooks/useSites"

export default function CreateSiteDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")

  const createSite = useCreateSite()

  function handleOpenChange(value: boolean) {
    if (createSite.isPending) return

    setOpen(value)

    if (!value) {
      setName("")
      createSite.reset()
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>

      <DialogTrigger asChild>
        <Button className="gap-2 bg-teal-600 text-white hover:bg-teal-700">
          <Plus className="size-4" />
          Create Site
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create a new site</DialogTitle>

          <DialogDescription>
            Create a location to organize and manage
            your RainHarvest devices.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault()

            if (!name.trim() || createSite.isPending) return

            createSite.mutate(
              { name: name.trim() },
              {
                onSuccess: () => {
                  setName("")
                  setOpen(false)
                  createSite.reset()
                },
              }
            )
          }}
        >

          <div className="space-y-2">
            <Label htmlFor="site-name">
              Site Name
            </Label>

            <Input
              id="site-name"
              placeholder="e.g. Greenhouse A"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              disabled={createSite.isPending}
              required
            />
          </div>

          {createSite.isError && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              Unable to create the site. Please try again.
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={createSite.isPending}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={
                !name.trim() || createSite.isPending
              }
              className="bg-teal-600 text-white hover:bg-teal-700"
            >
              {createSite.isPending && (
                <LoaderCircle className="mr-2 size-4 animate-spin" />
              )}

              Create Site
            </Button>
          </DialogFooter>

        </form>
      </DialogContent>
    </Dialog>
  )
}