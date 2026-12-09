import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { fetchClearances, registerKeyPickup } from '@/lib/api/clearance'
import { clearanceKeys } from '@/lib/api/queryKeys'

export const clearancesQuery = () =>
  queryOptions({
    queryKey: clearanceKeys.list(),
    queryFn: fetchClearances,
  })

export function useClearances() {
  return useSuspenseQuery(clearancesQuery()).data
}

export function useRegisterKeyPickup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (personId: string) => registerKeyPickup(personId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: clearanceKeys.all }),
  })
}
