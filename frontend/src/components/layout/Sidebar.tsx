import {
  Droplets,
  LayoutDashboard,
  Cpu,
  MapPin,
  Sprout,
  ChartNoAxesCombined,
  Bell,
  Settings,
  Users,
  LogOut,
} from "lucide-react"

import { NavLink } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { cn } from "@/lib/utils"

interface SidebarProps {
  onNavigate?: () => void
}

const navigation = [
  { name: "Overview", path: "/", icon: LayoutDashboard },
  { name: "Devices", path: "/devices", icon: Cpu },
  { name: "Sites", path: "/sites", icon: MapPin },
  {
    name: "Irrigation & Controls",
    path: "/irrigation",
    icon: Sprout,
  },
  {
    name: "Analytics",
    path: "/analytics",
    icon: ChartNoAxesCombined,
  },
  { name: "Alerts", path: "/alerts", icon: Bell },
  { name: "Settings", path: "/settings", icon: Settings },
]

export default function Sidebar({
  onNavigate,
}: SidebarProps) {
  const { user, isAdmin, logout } = useAuth()

  const items = isAdmin
    ? [
        ...navigation,
        { name: "Users", path: "/users", icon: Users },
      ]
    : navigation

  const handleLogout = () => {
    onNavigate?.()
    logout()
  }

  return (
    <aside className="flex h-dvh w-64 shrink-0 flex-col bg-[#092d36] text-white">

      {/* Logo */}
      <div className="flex h-20 shrink-0 items-center gap-3 px-6">

        <div className="flex size-10 items-center justify-center rounded-xl bg-teal-500/15">
          <Droplets className="size-6 text-teal-300" />
        </div>

        <div>
          <h1 className="text-lg font-bold">
            RainHarvest
          </h1>

          <p className="text-xs text-slate-400">
            Smart Water Management
          </p>
        </div>

      </div>

      {/* Navigation */}
      <nav
        aria-label="Main navigation"
        className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-6"
      >

        <p className="mb-4 px-3 text-xs font-semibold tracking-wider text-slate-400">
          WORKSPACE
        </p>

        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors",
                isActive
                  ? "bg-teal-500/20 text-teal-300"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              )
            }
          >
            <item.icon className="size-5 shrink-0" />

            {item.name}
          </NavLink>
        ))}

      </nav>

      {/* User Profile */}
      <div className="shrink-0 border-t border-white/10 p-4">

        <div className="flex items-center gap-3">

          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-teal-500/20 font-semibold text-teal-300">
            {user?.username.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0 flex-1">

            <p className="truncate text-sm font-medium">
              {user?.username}
            </p>

            <p className="text-xs text-slate-400">
              {isAdmin ? "Administrator" : "User"}
            </p>

          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut className="size-5" />
          </button>

        </div>

      </div>

    </aside>
  )
}