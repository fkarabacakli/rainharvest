import { useId } from "react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface SettingsFieldProps {
  label: string
  description?: string
  value: string
  unit?: string
  min?: number
  max?: number
  step?: number | "any"
  disabled?: boolean
  error?: string
  onChange: (value: string) => void
}

export default function SettingsField({
  label,
  description,
  value,
  unit,
  min,
  max,
  step = "any",
  disabled = false,
  error,
  onChange,
}: SettingsFieldProps) {
  const id = useId()

  return (
    <div className="space-y-2">

      <Label
        htmlFor={id}
        className="text-sm font-medium text-slate-700"
      >
        {label}
      </Label>

      <div className="relative">

        <Input
          id={id}
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error
              ? `${id}-error`
              : description
                ? `${id}-description`
                : undefined
          }
          onChange={(event) =>
            onChange(event.target.value)
          }
          className={`${
            unit ? "pr-16" : ""
          } ${
            error
              ? "border-red-500 focus-visible:ring-red-500"
              : ""
          }`}
        />

        {unit && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">
            {unit}
          </span>
        )}

      </div>

      {description && (
        <p
          id={`${id}-description`}
          className="text-xs leading-relaxed text-slate-500"
        >
          {description}
        </p>
      )}

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-red-600"
        >
          {error}
        </p>
      )}

    </div>
  )
}