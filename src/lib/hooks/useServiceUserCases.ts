import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { serviceUserKeys } from '@/lib/api/queryKeys'
import { type ExtensionInput, extendService, fetchServiceUserCases, type ServiceUserCase } from '@/lib/api/serviceUsers'

export const serviceUserCasesQuery = () =>
  queryOptions({
    queryKey: serviceUserKeys.cases(),
    queryFn: fetchServiceUserCases,
  })

export function useServiceUserCases() {
  return useSuspenseQuery(serviceUserCasesQuery()).data
}

export function useExtendService() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ExtensionInput }) => extendService(id, input),
    onSuccess: (updated) =>
      queryClient.setQueryData<ServiceUserCase[]>(serviceUserKeys.cases(), (cases) =>
        cases?.map((item) => (item.id === updated.id ? updated : item)),
      ),
  })
}
