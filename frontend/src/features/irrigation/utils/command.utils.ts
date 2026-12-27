import type { Command } from "@/types/command.types"

export const ACTION_LABELS: Record<string, string> = {
  irrigate: "Start Irrigation",
  stop: "Stop Irrigation",
  pump_on: "Pump On",
  pump_off: "Pump Off",
  lid_open: "Open Lid",
  lid_close: "Close Lid",
}

const REASON_LABELS: Record<string, string> = {
  tank_empty: "Tank level too low",
  busy: "The pumps are already running",
  invalid: "The device cannot do this right now",
  publish_failed: "Failed to deliver command to device",
  timeout: "The device did not answer",
}

const COMPLETED_LABELS: Record<string, string> = {
  irrigate: "Irrigation finished.",
  pump_on: "Irrigation finished.",
  stop: "Irrigation stopped.",
  pump_off: "Irrigation stopped.",
  lid_open: "The lid was told to open.",
  lid_close: "The lid was told to close.",
}

export function describeReason(action: string, reason: string) {
  // The board refuses to move a lid whose end positions were never set
  if (action.startsWith("lid_") && reason === "invalid") {
    return "Lid angles are not set on the device"
  }

  return REASON_LABELS[reason] ?? reason
}

export interface CommandOutcome {
  tone: "pending" | "success" | "warning" | "error"
  text: string
}

/** What became of a command, in one sentence. */
export function describeOutcome(command: Command): CommandOutcome {
  const reason = command.statusReason
    ? describeReason(command.action, command.statusReason)
    : null

  switch (command.status) {
    case "Sent":
      return {
        tone: "pending",
        text: "Waiting for the device to answer...",
      }

    case "Accepted":
      return {
        tone: "pending",
        text: "Irrigation is running.",
      }

    case "Completed":
      return reason
        ? { tone: "warning", text: `Ended early: ${reason}.` }
        : {
            tone: "success",
            text: COMPLETED_LABELS[command.action] ?? "Done.",
          }

    case "Rejected":
      return {
        tone: "error",
        text: `The device refused: ${reason ?? "no reason given"}.`,
      }

    case "Expired":
      return {
        tone: "error",
        text:
          command.statusReason === "publish_failed"
            ? "The command could not be delivered. Please try again."
            : "The device did not answer. Check its state before trying again.",
      }
  }
}
