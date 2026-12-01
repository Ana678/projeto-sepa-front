import { queryOptions, useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { sessionKeys } from '@/lib/api/queryKeys'
import { fetchCurrentPerson, fetchSelectablePeople } from '@/lib/api/session'

export const currentPersonQuery = () =>
  queryOptions({
    queryKey: sessionKeys.current(),
    queryFn: fetchCurrentPerson,
    staleTime: Infinity,
    retry: false,
  })

export const selectablePeopleQuery = () =>
  queryOptions({
    queryKey: sessionKeys.people(),
    queryFn: fetchSelectablePeople,
  })

/** Só dentro das rotas `_app`, que carregam a sessão antes de abrir. */
export function useCurrentPerson() {
  return useSuspenseQuery(currentPersonQuery()).data
}

export function useSelectablePeople() {
  return useQuery(selectablePeopleQuery())
}
