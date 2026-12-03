import type { Site } from "@/types/auth.types"
import type { Device } from "@/types/device.types"

export type { Site }

export interface SiteDetail {
  site: Site
  devices: Device[]
}

export interface CreateSiteRequest {
  name: string
}

export interface UpdateSiteRequest {
  name: string
}

export interface SiteMember {
  userId: string
  username: string
  addedAt: string
}

export interface AssignDeviceRequest {
  siteId: string | null
}