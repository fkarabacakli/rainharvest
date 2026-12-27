import type { Alert } from "@/types/alert.types"

const AUTO_CLOSE_MS = 8000

let toasts: Alert[] = []

const listeners = new Set<() => void>()
const timers = new Map<string, ReturnType<typeof setTimeout>>()

function publish(next: Alert[]) {
  toasts = next
  listeners.forEach((listener) => listener())
}

function clearTimer(id: string) {
  clearTimeout(timers.get(id))
  timers.delete(id)
}

export function dismissAlertToast(id: string) {
  clearTimer(id)
  publish(toasts.filter((toast) => toast.id !== id))
}

export function clearAlertToasts() {
  timers.forEach((timer) => clearTimeout(timer))
  timers.clear()
  publish([])
}

/** Shows a raised or resolved alert; only the newest one per device and problem. */
export function showAlertToast(alert: Alert) {
  const replaced = toasts.filter(
    (toast) =>
      toast.deviceId === alert.deviceId &&
      toast.type === alert.type
  )

  replaced.forEach((toast) => clearTimer(toast.id))

  publish([
    alert,
    ...toasts.filter((toast) => !replaced.includes(toast)),
  ])

  // An open critical alert stays until someone closes it
  if (alert.severity !== "Critical" || alert.resolvedAt) {
    timers.set(
      alert.id,
      setTimeout(
        () => dismissAlertToast(alert.id),
        AUTO_CLOSE_MS
      )
    )
  }
}

export function subscribeToAlertToasts(listener: () => void) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export function getAlertToasts() {
  return toasts
}
