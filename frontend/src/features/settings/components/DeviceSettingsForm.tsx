import { useState } from "react"
import { isAxiosError } from "axios"

import {
  Save,
  RotateCcw,
  ShieldCheck,
  AlertCircle,
  LoaderCircle,
  Info,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react"

import { Button } from "@/components/ui/button"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"

import { settingsApi } from "@/api/settings.api"
import { useUpdateDeviceSettings } from "@/hooks/useDeviceSettings"

import TankSafetySettings from "./TankSafetySettings"
import SoilMoistureSettings from "./SoilMoistureSettings"
import IrrigationSettings from "./IrrigationSettings"

import {
  toSettingsFormValues,
  hasSettingsChanged,
  validateSettingsNumbers,
  toSettingsRequest,
  NUMERIC_SETTINGS_FIELDS,
} from "@/features/settings/utils/settings.utils"

import type {
  NumericSettingsField,
  SettingsFormErrors,
  SettingsFormValues,
} from "@/features/settings/utils/settings.utils"

import type {
  DeviceSettings,
} from "@/types/settings.types"

interface DeviceSettingsFormProps {
  settings: DeviceSettings
  isAdmin: boolean
  // The board decides about automatic irrigation and ignores its settings here
  boardManaged: boolean
}

interface SettingsDraft {
  values: SettingsFormValues
  baseline: SettingsFormValues
  updatedAt: string | null
}

interface ValidationProblem {
  errors?: Record<string, string[]>
}

export default function DeviceSettingsForm({
  settings,
  isAdmin,
  boardManaged,
}: DeviceSettingsFormProps) {
  const updateSettings = useUpdateDeviceSettings()

  const originalValues =
    toSettingsFormValues(settings)

  const [draft, setDraft] =
    useState<SettingsDraft | null>(null)

  const [errors, setErrors] =
    useState<SettingsFormErrors>({})

  const [confirmOpen, setConfirmOpen] =
    useState(false)

  const [isChecking, setIsChecking] =
    useState(false)

  const [submitError, setSubmitError] =
    useState<string | null>(null)

  const [validationSuccess, setValidationSuccess] =
    useState(false)

  const [conflict, setConflict] =
    useState(false)

  const values = draft?.values ?? originalValues

  const isBusy =
    isChecking || updateSettings.isPending

  const isDirty = draft !== null &&
    hasSettingsChanged(
      draft.values,
      draft.baseline
    )

  const hasConflict =
    conflict ||
    (
      draft !== null &&
      (
        draft.updatedAt !== settings.updatedAt ||
        hasSettingsChanged(
          originalValues,
          draft.baseline
        )
      )
    )

  function clearFeedback() {
    setSubmitError(null)
    setValidationSuccess(false)
    updateSettings.reset()
  }

  const handleChange = (
    field: NumericSettingsField,
    value: string
  ) => {
    if (!isAdmin || isBusy) return

    clearFeedback()

    setDraft((previous) => {
      const current = previous ?? {
        values: originalValues,
        baseline: originalValues,
        updatedAt: settings.updatedAt,
      }

      return {
        ...current,
        values: {
          ...current.values,
          [field]: value,
        },
      }
    })

    setErrors({})
  }

  const handleAutoIrrigationChange = (
    value: boolean
  ) => {
    if (!isAdmin || isBusy) return

    clearFeedback()

    setDraft((previous) => {
      const current = previous ?? {
        values: originalValues,
        baseline: originalValues,
        updatedAt: settings.updatedAt,
      }

      return {
        ...current,
        values: {
          ...current.values,
          autoIrrigation: value,
        },
      }
    })
  }

  const handleReset = () => {
    if (isBusy) return

    setDraft(null)
    setErrors({})
    setConflict(false)
    setConfirmOpen(false)

    clearFeedback()
  }

  const handleValidate = () => {
    if (!isAdmin || isBusy) return

    const validationErrors =
      validateSettingsNumbers(values)

    setErrors(validationErrors)

    setValidationSuccess(
      Object.keys(validationErrors).length === 0
    )
  }

  const handleSave = () => {
    if (
      !isAdmin ||
      !isDirty ||
      isBusy ||
      hasConflict
    ) {
      return
    }

    clearFeedback()

    const validationErrors =
      validateSettingsNumbers(values)

    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setConfirmOpen(true)
  }

  const handleConfirmSave = async () => {
    if (
      !isAdmin ||
      !draft ||
      !isDirty ||
      isBusy ||
      hasConflict
    ) {
      return
    }

    setIsChecking(true)
    setSubmitError(null)

    try {
      // Check the latest server configuration
      const latestSettings =
        await settingsApi.getSettings(
          settings.deviceId
        )

      const latestValues =
        toSettingsFormValues(latestSettings)

      // Prevent overwriting a changed configuration
      if (
        latestSettings.updatedAt !==
          draft.updatedAt ||
        hasSettingsChanged(
          latestValues,
          draft.baseline
        )
      ) {
        setConflict(true)
        setConfirmOpen(false)

        setSubmitError(
          "The device configuration has changed on the server. Refresh the page settings and discard your draft before editing again."
        )

        return
      }

      const validationErrors =
        validateSettingsNumbers(draft.values)

      setErrors(validationErrors)

      if (
        Object.keys(validationErrors).length > 0
      ) {
        setConfirmOpen(false)
        return
      }

      await updateSettings.mutateAsync({
        deviceId: settings.deviceId,
        data: toSettingsRequest(draft.values),
      })

      setDraft(null)
      setErrors({})
      setConflict(false)
      setValidationSuccess(false)
      setConfirmOpen(false)

    } catch (error) {
      setConfirmOpen(false)

      if (
        isAxiosError<ValidationProblem>(error)
      ) {
        const status = error.response?.status

        if (status === 400) {
          const backendErrors =
            error.response?.data?.errors

          const fieldErrors: SettingsFormErrors = {}

          for (
            const field of NUMERIC_SETTINGS_FIELDS
          ) {
            const message =
              backendErrors?.[field]?.[0]

            if (message) {
              fieldErrors[field] = message
            }
          }

          setErrors(fieldErrors)

          setSubmitError(
            "The server rejected the configuration. Review the settings and try again."
          )

        } else if (status === 403) {
          setSubmitError(
            "You do not have permission to modify device settings."
          )

        } else if (status === 404) {
          setSubmitError(
            "The selected device could not be found."
          )

        } else {
          setSubmitError(
            "The update could not be confirmed. Refresh the device settings before trying again."
          )
        }

      } else {
        setSubmitError(
          "Unable to confirm the configuration update."
        )
      }

    } finally {
      setIsChecking(false)
    }
  }

  return (
    <div className="space-y-6">

      {/* Permission Information */}
      {!isAdmin && (
        <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">

          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-blue-600" />

          <div>
            <p className="text-sm font-semibold text-blue-800">
              Read-only access
            </p>

            <p className="mt-1 text-xs text-blue-700">
              Only administrators can modify device
              configuration.
            </p>
          </div>

        </div>
      )}

      {/* Default Configuration */}
      {settings.isDefault && (
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">

          <Info className="mt-0.5 size-5 shrink-0 text-slate-500" />

          <div>
            <p className="text-sm font-semibold text-slate-800">
              Default configuration
            </p>

            <p className="mt-1 text-xs text-slate-600">
              This device is currently using the system
              default settings.
            </p>
          </div>

        </div>
      )}

      {/* Unsaved Changes */}
      {isDirty && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">

          <AlertCircle className="size-5 shrink-0 text-amber-600" />

          <p className="text-sm font-medium text-amber-800">
            You have unsaved changes.
          </p>

        </div>
      )}

      {/* Configuration Conflict */}
      {hasConflict && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
        >

          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-red-600" />

          <div>
            <p className="text-sm font-semibold text-red-800">
              Configuration conflict
            </p>

            <p className="mt-1 text-xs text-red-700">
              The server configuration has changed.
              Refresh the settings and discard your
              draft before making new changes.
            </p>
          </div>

        </div>
      )}

      {boardManaged && (
        <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">

          <Info className="mt-0.5 size-5 shrink-0 text-blue-600" />

          <div>
            <p className="text-sm font-semibold text-blue-800">
              This board manages automatic irrigation itself
            </p>

            <p className="mt-1 text-xs text-blue-700">
              Soil limits, the waiting time and automatic
              irrigation on or off are set on the board and
              cannot be changed from here.
            </p>
          </div>

        </div>
      )}

      {/* Settings Groups */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">

        <TankSafetySettings
          values={values}
          errors={errors}
          disabled={!isAdmin || isBusy || hasConflict}
          onChange={handleChange}
        />

        {!boardManaged && (
          <SoilMoistureSettings
            values={values}
            errors={errors}
            disabled={!isAdmin || isBusy || hasConflict}
            onChange={handleChange}
          />
        )}

        <IrrigationSettings
          boardManaged={boardManaged}
          values={values}
          errors={errors}
          disabled={!isAdmin || isBusy || hasConflict}
          onChange={handleChange}
          onAutoIrrigationChange={
            handleAutoIrrigationChange
          }
        />

      </div>

      {/* Form Footer */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">

        <div>

          <p className="text-sm font-medium text-slate-700">
            Last updated
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {settings.updatedAt
              ? new Date(
                  settings.updatedAt
                ).toLocaleString("en-GB")
              : "System default configuration"}
          </p>

        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-3">

            <Button
              type="button"
              variant="outline"
              disabled={
                (!draft && !hasConflict) || isBusy
              }
              onClick={handleReset}
            >
              <RotateCcw className="mr-2 size-4" />
              Discard Changes
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={
                !isDirty ||
                isBusy ||
                hasConflict
              }
              onClick={handleValidate}
            >
              Validate
            </Button>

            <Button
              type="button"
              disabled={
                !isDirty ||
                isBusy ||
                hasConflict
              }
              onClick={handleSave}
              className="bg-teal-600 text-white hover:bg-teal-700"
            >

              {isBusy ? (
                <LoaderCircle className="mr-2 size-4 animate-spin" />
              ) : (
                <Save className="mr-2 size-4" />
              )}

              {isBusy
                ? "Saving..."
                : "Save Settings"}

            </Button>

          </div>
        )}

      </div>

      {/* Validation Success */}
      {validationSuccess && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4"
        >

          <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />

          <p className="text-sm text-emerald-700">
            All configuration values are valid.
          </p>

        </div>
      )}

      {/* Validation Errors */}
      {Object.values(errors).some(Boolean) && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
        >

          <AlertCircle className="size-5 shrink-0 text-red-600" />

          <p className="text-sm text-red-700">
            Please correct the highlighted fields
            before saving.
          </p>

        </div>
      )}

      {/* Saving State */}
      {isBusy && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4"
        >

          <LoaderCircle className="size-5 animate-spin text-blue-600" />

          <p className="text-sm text-blue-700">
            Checking and updating device configuration...
          </p>

        </div>
      )}

      {/* Successful Save and Publish */}
      {!isBusy &&
        updateSettings.isSuccess &&
        updateSettings.data.configPublished && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4"
          >

            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />

            <div>
              <p className="text-sm font-semibold text-emerald-800">
                Settings saved successfully
              </p>

              <p className="mt-1 text-xs text-emerald-700">
                The configuration was saved and
                published to the MQTT broker.
              </p>
            </div>

          </div>
        )}

      {/* Saved but MQTT Publish Failed */}
      {!isBusy &&
        updateSettings.isSuccess &&
        !updateSettings.data.configPublished && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4"
          >

            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600" />

            <div>
              <p className="text-sm font-semibold text-amber-800">
                Settings saved with a warning
              </p>

              <p className="mt-1 text-xs text-amber-700">
                The configuration was saved, but
                MQTT publishing was unsuccessful.
                Device synchronization is not confirmed.
              </p>
            </div>

          </div>
        )}

      {/* Submission Error */}
      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
        >

          <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-600" />

          <p className="text-sm text-red-700">
            {submitError}
          </p>

        </div>
      )}

      {/* Save Confirmation */}
      <Dialog
        open={confirmOpen}
        onOpenChange={(open) => {
          if (!isBusy) {
            setConfirmOpen(open)
          }
        }}
      >

        <DialogContent>

          <DialogHeader>

            <DialogTitle>
              Save Device Configuration?
            </DialogTitle>

            <DialogDescription>
              You are about to update the safety
              thresholds and irrigation settings for
              device {settings.deviceId}.
            </DialogDescription>

          </DialogHeader>

          <div className="space-y-3">

            <div className="flex items-start gap-3 rounded-lg bg-amber-50 p-3">

              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600" />

              <p className="text-sm text-amber-700">
                These settings affect pump safety and
                automatic irrigation behavior.
              </p>

            </div>

            <p className="text-sm text-slate-500">
              The server will validate and save the
              configuration before publishing the
              device-side settings.
            </p>

          </div>

          <DialogFooter>

            <Button
              type="button"
              variant="outline"
              disabled={isBusy}
              onClick={() => setConfirmOpen(false)}
            >
              Cancel
            </Button>

            <Button
              type="button"
              disabled={
                isBusy ||
                !isAdmin ||
                hasConflict
              }
              onClick={handleConfirmSave}
              className="bg-teal-600 text-white hover:bg-teal-700"
            >

              {isBusy ? (
                <LoaderCircle className="mr-2 size-4 animate-spin" />
              ) : (
                <Save className="mr-2 size-4" />
              )}

              Confirm & Save

            </Button>

          </DialogFooter>

        </DialogContent>

      </Dialog>

    </div>
  )
}