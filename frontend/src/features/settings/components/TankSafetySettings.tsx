import { Droplets, ShieldCheck } from "lucide-react"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"

import SettingsField from "./SettingsField"

import type {
  SettingsFormValues,
  SettingsFormErrors,
  NumericSettingsField,
} from "@/features/settings/utils/settings.utils"

interface TankSafetySettingsProps {
  values: SettingsFormValues
  errors: SettingsFormErrors
  disabled: boolean
  onChange: (
    field: NumericSettingsField,
    value: string
  ) => void
}

export default function TankSafetySettings({
  values,
  errors,
  disabled,
  onChange,
}: TankSafetySettingsProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
            <Droplets className="size-5" />
          </div>

          <div>
            <CardTitle className="text-base">
              Tank Safety
            </CardTitle>

            <CardDescription>
              Configure minimum water level protection.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <SettingsField
          label="Minimum Tank Level"
          value={values.levelMinPct}
          unit="%"
          description="Minimum water level required for safe irrigation."
          step="any"
          disabled={disabled}
          error={errors.levelMinPct}
          onChange={(value) =>
            onChange("levelMinPct", value)
          }
        />

        <div className="flex items-start gap-3 rounded-lg bg-cyan-50 p-3">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-cyan-600" />

          <p className="text-xs leading-relaxed text-cyan-700">
            Low water level protection helps prevent the pump
            from operating when the tank does not contain
            enough water.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}