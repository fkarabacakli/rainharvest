import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { useAuth } from "@/hooks/useAuth"
import { usersApi } from "@/api/users.api"

import type {
  CreateUserRequest,
} from "@/types/user.types"

export function useUsers() {
  const { isAdmin } = useAuth()

  return useQuery({
    queryKey: ["users"],
    queryFn: usersApi.getUsers,
    enabled: isAdmin,
  })
}

export function useCreateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateUserRequest) =>
      usersApi.createUser(data),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["users"],
      })
    },
  })
}