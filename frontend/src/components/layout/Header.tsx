import { Menu, ChevronDown } from "lucide-react"
import { Link, useLocation, matchPath } from "react-router-dom"

import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"

import LiveConnection from "@/components/layout/LiveConnection"
import NotificationBell from "@/features/alerts/components/NotificationBell"

const pageTitles: Record<string, string> = {
  "/": "Overview",
  "/devices": "Devices",
  "/sites": "Sites",
  "/irrigation": "Irrigation & Controls",
  "/analytics": "Analytics",
  "/alerts": "Alerts",
  "/settings": "Settings",
  "/users": "Users",
}

function getPageTitle(pathname: string): string {
  if (matchPath("/devices/:deviceId", pathname)) {
    return "Device Details"
  }

  if (matchPath("/sites/:siteId", pathname)) {
    return "Site Details"
  }

  return pageTitles[pathname] ?? "RainHarvest"
}

interface HeaderProps {
  onMenuClick: () => void
}

export default function Header({
  onMenuClick,
}: HeaderProps) {
  const { user, isAdmin } = useAuth()
  const location = useLocation()

  const pageTitle = getPageTitle(location.pathname)

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6">

      {/* Left Section */}
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu className="size-5" />
        </Button>

        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold text-slate-900">
            {pageTitle}
          </h2>

          <p className="hidden text-xs text-slate-500 sm:block">
            RainHarvest Management Panel
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex shrink-0 items-center gap-2 md:gap-5">

        {/* Live Connection */}
        <LiveConnection />

        {/* Live Alert Notifications */}
        <NotificationBell />

        <div className="h-8 w-px bg-slate-200" />

        {/* User Profile */}
        <Link
          to="/settings"
          className="flex items-center gap-3 rounded-lg p-1 transition-colors hover:bg-slate-50"
        >
          <div className="flex size-9 items-center justify-center rounded-full bg-teal-100 text-sm font-semibold text-teal-700">
            {user?.username.charAt(0).toUpperCase()}
          </div>

          <div className="hidden text-left sm:block">
            <p className="text-sm font-semibold text-slate-800">
              {user?.username}
            </p>

            <p className="text-xs text-slate-500">
              {isAdmin ? "Administrator" : "User"}
            </p>
          </div>

          <ChevronDown className="hidden size-4 text-slate-400 sm:block" />
        </Link>

      </div>
    </header>
  )
}