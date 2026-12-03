import { apiClient } from "@/api/client"

import type {
  UserDto,
  CreateUserRequest,
} from "@/types/user.types"

export const usersApi = {
  async getUsers(): Promise<UserDto[]> {
    const response = await apiClient.get<UserDto[]>(
      "/users"
    )

    return response.data
  },

  async createUser(
    data: CreateUserRequest
  ): Promise<UserDto> {
    const response = await apiClient.post<UserDto>(
      "/users",
      data
    )

    return response.data
  },
}