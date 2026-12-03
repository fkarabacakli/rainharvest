import { FlaskConical } from "lucide-react"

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

interface WaterQualitySettingsProps {
  values: SettingsFormValues
  errors: SettingsFormErrors
  disabled: boolean
  onChange: (
    field: NumericSettingsField,
    value: string
  ) => void
}

export default function WaterQualitySettings({
  values,
  errors,
  disabled,
  onChange,
}: WaterQualitySettingsProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <FlaskConical className="size-5" />
          </div>

          <div>
            <CardTitle className="text-base">
              Water Quality
            </CardTitle>

            <CardDescription>
              Configure water quality thresholds.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SettingsField
            label="Minimum pH"
            value={values.phMin}
            description="Lower acceptable pH threshold."
            step="any"
            disabled={disabled}
            error={errors.phMin}
            onChange={(value) => onChange("phMin", value)}
          />

          <SettingsField
            label="Maximum pH"
            value={values.phMax}
            description="Upper acceptable pH threshold."
            step="any"
            disabled={disabled}
            error={errors.phMax}
            onChange={(value) => onChange("phMax", value)}
          />
        </div>

        <SettingsField
          label="Maximum Turbidity"
          value={values.turbidityMaxNtu}
          unit="NTU"
          description="Maximum acceptable water turbidity."
          step="any"
          disabled={disabled}
          error={errors.turbidityMaxNtu}
          onChange={(value) =>
            onChange("turbidityMaxNtu", value)
          }
        />

        <div className="rounded-lg bg-violet-50 p-3 text-xs leading-relaxed text-violet-700">
          Water quality thresholds are used by the system
          to evaluate whether water is suitable for irrigation.
        </div>
      </CardContent>
    </Card>
  )
}