import type {
  User,
  UserRole,
} from "@/types/auth.types"

export interface UserDto extends User {
  createdAt: string
}

export interface CreateUserRequest {
  username: string
  password: string
  role?: UserRole
}