import { queryOptions, useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { serviceUserKeys } from '@/lib/api/queryKeys'
import {
  changeStatus,
  type ExtensionInput,
  extendService,
  fetchServiceUserCases,
  fetchStatusHistory,
  type ServiceUserCase,
  type StatusChangeInput,
} from '@/lib/api/serviceUsers'

export const serviceUserCasesQuery = () =>
  queryOptions({
    queryKey: serviceUserKeys.cases(),
    queryFn: fetchServiceUserCases,
  })

export function useServiceUserCases() {
  return useSuspenseQuery(serviceUserCasesQuery()).data
}

function useReplaceCase() {
  const queryClient = useQueryClient()
  return (updated: ServiceUserCase) =>
    queryClient.setQueryData<ServiceUserCase[]>(serviceUserKeys.cases(), (cases) =>
      cases?.map((item) => (item.id === updated.id ? updated : item)),
    )
}

export function useExtendService() {
  const replaceCase = useReplaceCase()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ExtensionInput }) => extendService(id, input),
    onSuccess: replaceCase,
  })
}

/** Histórico de situações de um caso; só busca quando há um caso aberto. */
export function useStatusHistory(id: string | undefined) {
  return useQuery({
    queryKey: serviceUserKeys.history(id ?? ''),
    queryFn: () => fetchStatusHistory(id ?? ''),
    enabled: id !== undefined,
  })
}

export function useChangeStatus() {
  const queryClient = useQueryClient()
  const replaceCase = useReplaceCase()
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: StatusChangeInput }) => changeStatus(id, input),
    onSuccess: (updated) => {
      replaceCase(updated)
      return queryClient.invalidateQueries({ queryKey: serviceUserKeys.history(updated.id) })
    },
  })
}
