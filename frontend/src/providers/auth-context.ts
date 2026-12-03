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
  login: (credentials: LoginRequest) => Promise<void>
  logout: () => void
}

export const AuthContext =
  createContext<AuthContextType | undefined>(undefined)