import { Timer, Zap } from "lucide-react"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"

import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

import SettingsField from "./SettingsField"

import type {
  SettingsFormValues,
  SettingsFormErrors,
  NumericSettingsField,
} from "@/features/settings/utils/settings.utils"

interface IrrigationSettingsProps {
  values: SettingsFormValues
  errors: SettingsFormErrors
  disabled: boolean
  boardManaged: boolean
  onChange: (
    field: NumericSettingsField,
    value: string
  ) => void
  onAutoIrrigationChange: (value: boolean) => void
}

export default function IrrigationSettings({
  values,
  errors,
  disabled,
  boardManaged,
  onChange,
  onAutoIrrigationChange,
}: IrrigationSettingsProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
            <Timer className="size-5" />
          </div>

          <div>
            <CardTitle className="text-base">
              Irrigation & Pump
            </CardTitle>

            <CardDescription>
              Configure irrigation timing and pump safety.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <SettingsField
          label="Irrigation Duration"
          value={values.irrigationDurationS}
          unit="sec"
          description={
            boardManaged
              ? "Suggested duration when you start irrigation by hand."
              : "Duration of an automatic irrigation cycle."
          }
          step={1}
          disabled={disabled}
          error={errors.irrigationDurationS}
          onChange={(value) =>
            onChange("irrigationDurationS", value)
          }
        />

        {!boardManaged && (
          <SettingsField
            label="Irrigation Cooldown"
            value={values.irrigationCooldownS}
            unit="sec"
            description="Waiting period between automatic irrigation cycles."
            step={1}
            disabled={disabled}
            error={errors.irrigationCooldownS}
            onChange={(value) =>
              onChange("irrigationCooldownS", value)
            }
          />
        )}

        <SettingsField
          label="Maximum Pump Runtime"
          value={values.pumpMaxS}
          unit="sec"
          description="Maximum permitted pump operating duration."
          step={1}
          disabled={disabled}
          error={errors.pumpMaxS}
          onChange={(value) =>
            onChange("pumpMaxS", value)
          }
        />

        {!boardManaged && (
          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
                <Zap className="size-5" />
              </div>

              <div className="space-y-1">
                <Label
                  htmlFor="settings-auto-irrigation"
                  className="font-semibold text-slate-800"
                >
                  Automatic Irrigation
                </Label>

                <p className="text-xs leading-relaxed text-slate-500">
                  Enable rule-based automatic watering.
                </p>
              </div>
            </div>

            <Switch
              id="settings-auto-irrigation"
              checked={values.autoIrrigation}
              disabled={disabled}
              onCheckedChange={onAutoIrrigationChange}
            />
          </div>
        )}

        <div className="rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
          Irrigation and pump settings affect device operation.
          Changes should be reviewed carefully before saving.
        </div>
      </CardContent>
    </Card>
  )
}