import type {
  DeviceSettings,
  UpdateDeviceSettingsRequest,
} from "@/types/settings.types"

export interface SettingsFormValues {
  levelMinPct: string
  soilDryPct: string
  soilWetPct: string
  irrigationDurationS: string
  irrigationCooldownS: string
  pumpMaxS: string
  autoIrrigation: boolean
}

export type NumericSettingsField = Exclude<
  keyof SettingsFormValues,
  "autoIrrigation"
>

export type SettingsFormErrors = Partial<
  Record<NumericSettingsField, string>
>

export const NUMERIC_SETTINGS_FIELDS: NumericSettingsField[] = [
  "levelMinPct",
  "soilDryPct",
  "soilWetPct",
  "irrigationDurationS",
  "irrigationCooldownS",
  "pumpMaxS",
]

interface FieldRule {
  min: number
  max: number
  integer?: boolean
}

export const SETTINGS_LIMITS: Record<
  NumericSettingsField,
  FieldRule
> = {
  levelMinPct: {
    min: 0,
    max: 100,
  },

  soilDryPct: {
    min: 0,
    max: 100,
  },

  soilWetPct: {
    min: 0,
    max: 100,
  },

  irrigationDurationS: {
    min: 5,
    max: 3600,
    integer: true,
  },

  irrigationCooldownS: {
    min: 0,
    max: 86400,
    integer: true,
  },

  pumpMaxS: {
    min: 5,
    max: 3600,
    integer: true,
  },
}

export function toSettingsFormValues(
  settings: DeviceSettings
): SettingsFormValues {
  return {
    levelMinPct: String(settings.levelMinPct),
    soilDryPct: String(settings.soilDryPct),
    soilWetPct: String(settings.soilWetPct),

    irrigationDurationS: String(
      settings.irrigationDurationS
    ),

    irrigationCooldownS: String(
      settings.irrigationCooldownS
    ),

    pumpMaxS: String(settings.pumpMaxS),
    autoIrrigation: settings.autoIrrigation,
  }
}

export function hasSettingsChanged(
  current: SettingsFormValues,
  original: SettingsFormValues
): boolean {
  return (
    NUMERIC_SETTINGS_FIELDS.some((field) => {
      const currentValue = current[field].trim()
      const originalValue = original[field].trim()

      if (
        currentValue === "" ||
        originalValue === ""
      ) {
        return currentValue !== originalValue
      }

      return (
        Number(currentValue) !==
        Number(originalValue)
      )
    }) ||
    current.autoIrrigation !== original.autoIrrigation
  )
}

export function validateSettingsNumbers(
  values: SettingsFormValues
): SettingsFormErrors {
  const errors: SettingsFormErrors = {}

  for (const field of NUMERIC_SETTINGS_FIELDS) {
    const rawValue = values[field].trim()
    const rule = SETTINGS_LIMITS[field]

    if (rawValue === "") {
      errors[field] = "This field is required."
      continue
    }

    const value = Number(rawValue)

    if (!Number.isFinite(value)) {
      errors[field] = "Enter a valid number."
      continue
    }

    if (rule.integer && !Number.isInteger(value)) {
      errors[field] = "Enter a whole number."
      continue
    }

    if (value < rule.min || value > rule.max) {
      errors[field] =
        `Must be between ${rule.min} and ${rule.max}.`
    }
  }

  // Soil moisture hysteresis
  if (
    !errors.soilDryPct &&
    !errors.soilWetPct &&
    Number(values.soilDryPct) >=
      Number(values.soilWetPct)
  ) {
    errors.soilWetPct =
      "Must be greater than the dry soil threshold."
  }

  // Pump safety limit
  if (
    !errors.irrigationDurationS &&
    !errors.pumpMaxS &&
    Number(values.irrigationDurationS) >
      Number(values.pumpMaxS)
  ) {
    errors.irrigationDurationS =
      "Must not exceed the maximum pump duration."
  }

  return errors
}

export function toSettingsRequest(
  values: SettingsFormValues
): UpdateDeviceSettingsRequest {
  const errors = validateSettingsNumbers(values)

  if (Object.keys(errors).length > 0) {
    throw new Error("Invalid settings values.")
  }

  return {
    levelMinPct: Number(values.levelMinPct),
    soilDryPct: Number(values.soilDryPct),
    soilWetPct: Number(values.soilWetPct),

    irrigationDurationS: Number(
      values.irrigationDurationS
    ),

    irrigationCooldownS: Number(
      values.irrigationCooldownS
    ),

    pumpMaxS: Number(values.pumpMaxS),
    autoIrrigation: values.autoIrrigation,
  }
}