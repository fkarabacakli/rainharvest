import {
  useState,
  useEffect,
  useRef,
} from "react"

import {
  Outlet,
  useLocation,
} from "react-router-dom"

import { X } from "lucide-react"

import Sidebar from "@/components/layout/Sidebar"
import Header from "@/components/layout/Header"

import AlertToaster from "@/features/alerts/components/AlertToaster"
import ActiveIrrigations from "@/features/irrigation/components/ActiveIrrigations"

export default function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false)

  const location = useLocation()

  const mainRef = useRef<HTMLElement>(null)

  const closeMobileMenu = () => {
    setMobileMenuOpen(false)
  }

  // Reset scroll position on page navigation
  useEffect(() => {
    mainRef.current?.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    })
  }, [location.pathname])

  // Close mobile navigation with Escape
  useEffect(() => {
    if (!mobileMenuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false)
      }
    }

    window.addEventListener("keydown", handleKeyDown)

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      )
    }
  }, [mobileMenuOpen])

  // Close mobile menu when switching to desktop
  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(min-width: 1024px)"
    )

    const handleResize = (
      event: MediaQueryListEvent
    ) => {
      if (event.matches) {
        setMobileMenuOpen(false)
      }
    }

    mediaQuery.addEventListener(
      "change",
      handleResize
    )

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleResize
      )
    }
  }, [])

  return (
    <div className="flex h-dvh overflow-hidden bg-slate-50">

      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">

          {/* Backdrop */}
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            onClick={closeMobileMenu}
            aria-label="Close navigation"
          />

          {/* Sidebar Panel */}
          <div className="relative w-64">

            <button
              type="button"
              onClick={closeMobileMenu}
              className="absolute right-2 top-2 z-10 rounded-lg p-1 text-white hover:bg-white/10"
              aria-label="Close menu"
            >
              <X className="size-5" />
            </button>

            <Sidebar
              onNavigate={closeMobileMenu}
            />

          </div>

        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">

        <Header
          onMenuClick={() => setMobileMenuOpen(true)}
        />

        <ActiveIrrigations />

        <main
          ref={mainRef}
          className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6 lg:p-8"
        >
          <Outlet />
        </main>

      </div>

      <AlertToaster />

    </div>
  )
}