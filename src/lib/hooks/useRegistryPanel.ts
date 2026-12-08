import { queryOptions, useQuery } from '@tanstack/react-query'
import { fetchRegistryPanel } from '@/lib/api/registryPanel'
import { registryPanelKeys } from '@/lib/api/queryKeys'

export const registryPanelQuery = (reference: string) =>
  queryOptions({
    queryKey: registryPanelKeys.month(reference),
    queryFn: () => fetchRegistryPanel(reference),
  })

export function useRegistryPanel(reference: string) {
  return useQuery({
    ...registryPanelQuery(reference),
    enabled: /^\d{4}-(0[1-9]|1[0-2])$/.test(reference),
  })
}
