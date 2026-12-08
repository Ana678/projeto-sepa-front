import { queryOptions, useSuspenseQuery } from '@tanstack/react-query'
import { serviceUserKeys } from '@/lib/api/queryKeys'
import { fetchServiceUserCases } from '@/lib/api/serviceUsers'

export const serviceUserCasesQuery = () =>
  queryOptions({
    queryKey: serviceUserKeys.cases(),
    queryFn: fetchServiceUserCases,
  })

export function useServiceUserCases() {
  return useSuspenseQuery(serviceUserCasesQuery()).data
}
