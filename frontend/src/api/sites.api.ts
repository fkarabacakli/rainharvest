import { apiClient } from "@/api/client"

import type {
  Site,
  SiteDetail,
  SiteMember,
  CreateSiteRequest,
  UpdateSiteRequest,
  AssignDeviceRequest,
} from "@/types/site.types"

import type { Device } from "@/types/device.types"

export const sitesApi = {
  async getSites(): Promise<Site[]> {
    const response = await apiClient.get<Site[]>(
      "/sites"
    )

    return response.data
  },

  async getSite(siteId: string): Promise<SiteDetail> {
    const response = await apiClient.get<SiteDetail>(
      `/sites/${encodeURIComponent(siteId)}`
    )

    return response.data
  },

  async createSite(
    data: CreateSiteRequest
  ): Promise<Site> {
    const response = await apiClient.post<Site>(
      "/sites",
      data
    )

    return response.data
  },

  async updateSite(
    siteId: string,
    data: UpdateSiteRequest
  ): Promise<void> {
    await apiClient.put(
      `/sites/${encodeURIComponent(siteId)}`,
      data
    )
  },

  async assignDevice(
    deviceId: string,
    data: AssignDeviceRequest
  ): Promise<Device> {
    const response = await apiClient.put<Device>(
      `/devices/${encodeURIComponent(deviceId)}/site`,
      data
    )

    return response.data
  },

  async getMembers(
    siteId: string
  ): Promise<SiteMember[]> {
    const response = await apiClient.get<SiteMember[]>(
      `/sites/${encodeURIComponent(siteId)}/members`
    )

    return response.data
  },

  async addMember(
    siteId: string,
    userId: string
  ): Promise<void> {
    await apiClient.put(
      `/sites/${encodeURIComponent(siteId)}/members/${encodeURIComponent(userId)}`
    )
  },

  async removeMember(
    siteId: string,
    userId: string
  ): Promise<void> {
    await apiClient.delete(
      `/sites/${encodeURIComponent(siteId)}/members/${encodeURIComponent(userId)}`
    )
  },
}