import { useState } from "react"
import type { FormEvent } from "react"

import {
  UserPlus,
  LoaderCircle,
  Eye,
  EyeOff,
  AlertCircle,
} from "lucide-react"

import { isAxiosError } from "axios"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { useCreateUser } from "@/hooks/useUsers"

import type { UserRole } from "@/types/auth.types"

interface ValidationErrors {
  username?: string
  password?: string
}

export default function CreateUserDialog() {
  const [open, setOpen] = useState(false)
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<UserRole>("User")

  const [showPassword, setShowPassword] =
    useState(false)

  const [errors, setErrors] =
    useState<ValidationErrors>({})

  const [submitError, setSubmitError] =
    useState("")

  const createUser = useCreateUser()

  const resetForm = () => {
    setUsername("")
    setPassword("")
    setRole("User")
    setShowPassword(false)
    setErrors({})
    setSubmitError("")
    createUser.reset()
  }

  const handleOpenChange = (value: boolean) => {
    if (createUser.isPending) return

    if (!value) {
      resetForm()
    }

    setOpen(value)
  }

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (createUser.isPending) return

    setSubmitError("")

    const validationErrors: ValidationErrors = {}

    const normalizedUsername = username
      .trim()
      .toLowerCase()

    if (
      !/^[a-z0-9._-]{3,64}$/.test(
        normalizedUsername
      )
    ) {
      validationErrors.username =
        "Use 3–64 letters, numbers, dots, underscores or hyphens."
    }

    if (password.length === 0) {
      validationErrors.password =
        "Password is required."
    }

    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    try {
      await createUser.mutateAsync({
        username: normalizedUsername,
        password,
        role,
      })

      resetForm()
      setOpen(false)

    } catch (error) {
      if (isAxiosError(error)) {
        const status = error.response?.status
        const data = error.response?.data

        if (status === 409) {
          setErrors({
            username: "This username is already taken.",
          })

          return
        }

        if (status === 400 && data?.errors) {
          setErrors({
            username: data.errors.username?.[0],
            password: data.errors.password?.[0],
          })

          setSubmitError(
            "Please review the submitted information."
          )

          return
        }

        if (status === 403) {
          setSubmitError(
            "You do not have permission to create users."
          )

          return
        }
      }

      setSubmitError(
        "Unable to confirm user creation. Refresh the user list before trying again."
      )
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
    >

      <DialogTrigger asChild>
        <Button className="bg-teal-600 text-white hover:bg-teal-700">
          <UserPlus className="mr-2 size-4" />
          Create User
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">

        <DialogHeader>
          <DialogTitle>
            Create New User
          </DialogTitle>

          <DialogDescription>
            Register a new RainHarvest account and
            assign an access role.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          {/* Username */}
          <div className="space-y-2">

            <Label htmlFor="new-username">
              Username
            </Label>

            <Input
              id="new-username"
              value={username}
              placeholder="Enter username"
              autoComplete="off"
              maxLength={64}
              disabled={createUser.isPending}
              aria-invalid={Boolean(errors.username)}
              onChange={(event) => {
                setUsername(event.target.value)

                setErrors((previous) => ({
                  ...previous,
                  username: undefined,
                }))
              }}
            />

            {errors.username ? (
              <p className="text-xs text-red-600">
                {errors.username}
              </p>
            ) : (
              <p className="text-xs text-slate-500">
                3–64 characters. Letters, numbers,
                dots, underscores and hyphens.
              </p>
            )}

          </div>

          {/* Password */}
          <div className="space-y-2">

            <Label htmlFor="new-password">
              Password
            </Label>

            <div className="relative">

              <Input
                id="new-password"
                type={
                  showPassword ? "text" : "password"
                }
                value={password}
                placeholder="Enter password"
                autoComplete="new-password"
                disabled={createUser.isPending}
                aria-invalid={Boolean(errors.password)}
                className="pr-10"
                onChange={(event) => {
                  setPassword(event.target.value)

                  setErrors((previous) => ({
                    ...previous,
                    password: undefined,
                  }))
                }}
              />

              <button
                type="button"
                disabled={createUser.isPending}
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>

            </div>

            {errors.password && (
              <p className="text-xs text-red-600">
                {errors.password}
              </p>
            )}

          </div>

          {/* Role */}
          <div className="space-y-2">

            <Label htmlFor="new-user-role">
              Account Role
            </Label>

            <Select
              value={role}
              disabled={createUser.isPending}
              onValueChange={(value) =>
                setRole(value as UserRole)
              }
            >

              <SelectTrigger
                id="new-user-role"
                className="w-full"
              >
                <SelectValue />
              </SelectTrigger>

              <SelectContent>

                <SelectItem value="User">
                  Regular User
                </SelectItem>

                <SelectItem value="Admin">
                  Administrator
                </SelectItem>

              </SelectContent>

            </Select>

            <p className="text-xs leading-relaxed text-slate-500">
              {role === "Admin"
                ? "Administrators have full management access."
                : "Regular users can access devices assigned through site memberships."}
            </p>

          </div>

          {role === "Admin" && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              This account will have administrator
              privileges across the system.
            </div>
          )}

          {/* API Error */}
          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />

              {submitError}
            </div>
          )}

          <DialogFooter>

            <Button
              type="button"
              variant="outline"
              disabled={createUser.isPending}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={createUser.isPending}
              className="bg-teal-600 text-white hover:bg-teal-700"
            >
              {createUser.isPending ? (
                <>
                  <LoaderCircle className="mr-2 size-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 size-4" />
                  Create User
                </>
              )}
            </Button>

          </DialogFooter>

        </form>

      </DialogContent>

    </Dialog>
  )
}