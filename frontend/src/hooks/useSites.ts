import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { useAuth } from "@/hooks/useAuth"
import { sitesApi } from "@/api/sites.api"

import type {
  CreateSiteRequest,
  UpdateSiteRequest,
} from "@/types/site.types"

export function useSites() {
  return useQuery({
    queryKey: ["sites"],
    queryFn: sitesApi.getSites,
  })
}

export function useSite(siteId: string) {
  return useQuery({
    queryKey: ["sites", siteId],
    queryFn: () => sitesApi.getSite(siteId),
    enabled: Boolean(siteId),
  })
}

export function useCreateSite() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateSiteRequest) =>
      sitesApi.createSite(data),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["sites"],
      })
    },
  })
}

export function useUpdateSite() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      siteId,
      data,
    }: {
      siteId: string
      data: UpdateSiteRequest
    }) => sitesApi.updateSite(siteId, data),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["sites"],
      })
    },
  })
}

export function useAssignDevice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      deviceId,
      siteId,
    }: {
      deviceId: string
      siteId: string | null
    }) =>
      sitesApi.assignDevice(deviceId, { siteId }),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["devices"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["sites"],
        }),
      ])
    },
  })
}

export function useSiteMembers(siteId: string) {
  const { isAdmin } = useAuth()

  return useQuery({
    queryKey: ["sites", siteId, "members"],
    queryFn: () => sitesApi.getMembers(siteId),
    enabled: isAdmin && Boolean(siteId),
  })
}

export function useAddSiteMember() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      siteId,
      userId,
    }: {
      siteId: string
      userId: string
    }) => sitesApi.addMember(siteId, userId),

    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({
        queryKey: [
          "sites",
          variables.siteId,
          "members",
        ],
      })
    },
  })
}

export function useRemoveSiteMember() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      siteId,
      userId,
    }: {
      siteId: string
      userId: string
    }) => sitesApi.removeMember(siteId, userId),

    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({
        queryKey: [
          "sites",
          variables.siteId,
          "members",
        ],
      })
    },
  })
}