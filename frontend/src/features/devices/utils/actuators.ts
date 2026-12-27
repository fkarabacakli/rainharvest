import {
  Container,
  Power,
  Sprout,
  type LucideIcon,
} from "lucide-react"

import type { Device } from "@/types/device.types"

export interface ActuatorView {
  label: string
  description: string
  icon: LucideIcon
  // undefined: the device has not reported it
  active: boolean | undefined
  activeLabel: string
  inactiveLabel: string
}

/** What to show for a device; the lid only once the board reports one. */
export function getActuatorViews(device: Device): ActuatorView[] {
  // Before the first report the server sends "off", and an offline device may
  // have changed since: neither is known.
  const actuators =
    device.isOnline && device.actuators?.reportedAt
      ? device.actuators
      : undefined

  const views: ActuatorView[] = [
    {
      label: "Water Pump",
      description: "Water pump relay status",
      icon: Power,
      active: actuators?.pumpOn,
      activeLabel: "ON",
      inactiveLabel: "OFF",
    },
    {
      label: "Irrigation",
      description: "Current irrigation operation",
      icon: Sprout,
      active: actuators?.irrigating,
      activeLabel: "ACTIVE",
      inactiveLabel: "INACTIVE",
    },
  ]

  const lid = device.actuators?.lid

  if (lid) {
    views.push({
      label: "Tank Lid",
      description: "Last commanded position, not measured",
      icon: Container,
      active:
        !actuators || lid === "unknown"
          ? undefined
          : lid !== "closed",
      activeLabel: lid === "moving" ? "MOVING" : "OPEN",
      inactiveLabel: "CLOSED",
    })
  }

  return views
}
