import { apiClient } from "@/api/client"

import type {
  LoginRequest,
  TokenResponse,
  CurrentUser,
} from "@/types/auth.types"

export const authApi = {
  async login(
    credentials: LoginRequest
  ): Promise<TokenResponse> {
    const formData = new URLSearchParams()

    formData.append("grant_type", "password")
    formData.append("username", credentials.username)
    formData.append("password", credentials.password)

    const response = await apiClient.post<TokenResponse>(
      "/auth/token",
      formData,
      {
        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded",
        },
      }
    )

    return response.data
  },

  async getCurrentUser(): Promise<CurrentUser> {
    const response =
      await apiClient.get<CurrentUser>("/auth/me")

    return response.data
  },
}
