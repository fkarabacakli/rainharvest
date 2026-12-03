import { Sprout } from "lucide-react"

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

interface SoilMoistureSettingsProps {
  values: SettingsFormValues
  errors: SettingsFormErrors
  disabled: boolean
  onChange: (
    field: NumericSettingsField,
    value: string
  ) => void
}

export default function SoilMoistureSettings({
  values,
  errors,
  disabled,
  onChange,
}: SoilMoistureSettingsProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Sprout className="size-5" />
          </div>

          <div>
            <CardTitle className="text-base">
              Soil Moisture
            </CardTitle>

            <CardDescription>
              Configure soil moisture thresholds.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <SettingsField
          label="Dry Soil Threshold"
          value={values.soilDryPct}
          unit="%"
          description="Soil moisture threshold used to detect dry soil."
          step="any"
          disabled={disabled}
          error={errors.soilDryPct}
          onChange={(value) =>
            onChange("soilDryPct", value)
          }
        />

        <SettingsField
          label="Wet Soil Threshold"
          value={values.soilWetPct}
          unit="%"
          description="Soil moisture threshold used to detect wet soil."
          step="any"
          disabled={disabled}
          error={errors.soilWetPct}
          onChange={(value) =>
            onChange("soilWetPct", value)
          }
        />

        <div className="rounded-lg bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-700">
          Soil moisture thresholds help the automatic irrigation
          system determine when watering is needed.
        </div>
      </CardContent>
    </Card>
  )
}