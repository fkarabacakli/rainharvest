export type UserRole = "Admin" | "User"

export interface User {
  id: string
  username: string
  role: UserRole
}

export interface Site {
  id: string
  name: string
  createdAt: string
}

export interface LoginRequest {
  username: string
  password: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
  expires_in: number | string
  user: User
}

export interface TokenError {
  error: string
  error_description: string
}

export interface CurrentUser extends User {
  sites: Site[]
}