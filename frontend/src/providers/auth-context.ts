import { createContext } from "react"

import type {
  CurrentUser,
  LoginRequest,
} from "@/types/auth.types"

export interface AuthContextType {
  user: CurrentUser | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  isAdmin: boolean
  // The user was signed out by the server, not by choice
  sessionExpired: boolean
  login: (credentials: LoginRequest) => Promise<void>
  logout: () => void
}

export const AuthContext =
  createContext<AuthContextType | undefined>(undefined)