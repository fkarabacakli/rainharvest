import {
  MapPin,
  Cpu,
  Wifi,
  CalendarDays,
  ArrowRight,
} from "lucide-react"

import { Link } from "react-router-dom"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

import type { Site } from "@/types/site.types"
import type { Device } from "@/types/device.types"

interface SiteCardProps {
  site: Site
  devices: Device[]
}

export default function SiteCard({
  site,
  devices,
}: SiteCardProps) {
  const siteDevices = devices.filter(
    (device) => device.siteId === site.id
  )

  const onlineDevices = siteDevices.filter(
    (device) => device.isOnline
  ).length

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="space-y-5 p-5">

        {/* Site Header */}
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-teal-50">
            <MapPin className="size-6 text-teal-600" />
          </div>

          <div className="min-w-0">
            <h3 className="truncate font-semibold text-slate-900">
              {site.name}
            </h3>

            <p className="text-xs text-slate-500">
              RainHarvest Site
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100" />

        {/* Device Statistics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2">
              <Cpu className="size-4 text-sky-600" />

              <span className="text-xs text-slate-500">
                Devices
              </span>
            </div>

            <p className="mt-2 text-2xl font-bold text-slate-900">
              {siteDevices.length}
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50 p-4">
            <div className="flex items-center gap-2">
              <Wifi className="size-4 text-emerald-600" />

              <span className="text-xs text-emerald-700">
                Online
              </span>
            </div>

            <p className="mt-2 text-2xl font-bold text-emerald-700">
              {onlineDevices}
            </p>
          </div>
        </div>

        {/* Created Date */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <CalendarDays className="size-4" />

          Created:{" "}
          {new Date(site.createdAt).toLocaleDateString()}
        </div>

        {/* Details */}
        <Button
          asChild
          variant="outline"
          className="w-full justify-between"
        >
          <Link to={`/sites/${encodeURIComponent(site.id)}`}>
            View site
            <ArrowRight className="size-4" />
          </Link>
        </Button>

      </CardContent>
    </Card>
  )
}