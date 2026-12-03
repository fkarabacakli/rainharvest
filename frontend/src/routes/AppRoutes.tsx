import { lazy, Suspense } from "react"

import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom"

import { LoaderCircle } from "lucide-react"

import LoginPage from "@/pages/LoginPage"

import { ProtectedRoute } from "@/routes/ProtectedRoute"
import AdminRoute from "@/routes/AdminRoute"

import DashboardLayout from "@/layouts/DashboardLayout"

// Lazy-loaded pages
const DashboardPage = lazy(
  () => import("@/pages/DashboardPage")
)

const DevicesPage = lazy(
  () => import("@/pages/DevicesPage")
)

const DeviceDetailPage = lazy(
  () => import("@/pages/DeviceDetailPage")
)

const SitesPage = lazy(
  () => import("@/pages/SitesPage")
)

const SiteDetailPage = lazy(
  () => import("@/pages/SiteDetailPage")
)

const IrrigationPage = lazy(
  () => import("@/pages/IrrigationPage")
)

const AnalyticsPage = lazy(
  () => import("@/pages/AnalyticsPage")
)

const AlertsPage = lazy(
  () => import("@/pages/AlertsPage")
)

const SettingsPage = lazy(
  () => import("@/pages/SettingsPage")
)

const UsersPage = lazy(
  () => import("@/pages/UsersPage")
)

function PageLoader() {
  return (
    <div
      role="status"
      className="flex min-h-60 items-center justify-center gap-3 text-slate-500"
    >
      <LoaderCircle className="size-6 animate-spin text-teal-600" />

      <span className="text-sm">
        Loading page...
      </span>
    </div>
  )
}

export default function AppRoutes() {
  return (
    <Routes>

      <Route
        path="/login"
        element={<LoginPage />}
      />

      <Route element={<ProtectedRoute />}>

        <Route element={<DashboardLayout />}>

          <Route
            index
            element={
              <Suspense fallback={<PageLoader />}>
                <DashboardPage />
              </Suspense>
            }
          />

          <Route
            path="devices"
            element={
              <Suspense fallback={<PageLoader />}>
                <DevicesPage />
              </Suspense>
            }
          />

          <Route
            path="devices/:deviceId"
            element={
              <Suspense fallback={<PageLoader />}>
                <DeviceDetailPage />
              </Suspense>
            }
          />

          <Route
            path="sites"
            element={
              <Suspense fallback={<PageLoader />}>
                <SitesPage />
              </Suspense>
            }
          />

          <Route
            path="sites/:siteId"
            element={
              <Suspense fallback={<PageLoader />}>
                <SiteDetailPage />
              </Suspense>
            }
          />

          <Route
            path="irrigation"
            element={
              <Suspense fallback={<PageLoader />}>
                <IrrigationPage />
              </Suspense>
            }
          />

          <Route
            path="analytics"
            element={
              <Suspense fallback={<PageLoader />}>
                <AnalyticsPage />
              </Suspense>
            }
          />

          <Route
            path="alerts"
            element={
              <Suspense fallback={<PageLoader />}>
                <AlertsPage />
              </Suspense>
            }
          />

          <Route
            path="settings"
            element={
              <Suspense fallback={<PageLoader />}>
                <SettingsPage />
              </Suspense>
            }
          />

          {/* Admin Only Routes */}
          <Route element={<AdminRoute />}>

            <Route
              path="users"
              element={
                <Suspense fallback={<PageLoader />}>
                  <UsersPage />
                </Suspense>
              }
            />

          </Route>

        </Route>

      </Route>

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  )
}