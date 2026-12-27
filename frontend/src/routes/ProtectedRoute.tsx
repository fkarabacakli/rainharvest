import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { LoaderCircle } from "lucide-react"

export function ProtectedRoute() {
  const { isAuthenticated, isLoading, sessionExpired } =
    useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoaderCircle className="size-8 animate-spin text-teal-600" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        // After an expired session, sign-in returns to the same page
        state={
          sessionExpired
            ? { from: location.pathname }
            : undefined
        }
      />
    )
  }

  return <Outlet />
}