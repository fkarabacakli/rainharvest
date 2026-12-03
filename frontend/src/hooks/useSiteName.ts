
import { useSites } from "@/hooks/useSites"

export function useSiteName(
  siteId: string | null | undefined
): string {
  const { data: sites, isLoading, isError } = useSites()

  if (!siteId) {
    return "Unassigned device"
  }

  const site = sites?.find((item) => item.id === siteId)

  if (site) {
    return site.name
  }

  if (isLoading) {
    return "Loading site..."
  }

  if (isError) {
    return "Site unavailable"
  }

  return "Assigned to a site"
}
