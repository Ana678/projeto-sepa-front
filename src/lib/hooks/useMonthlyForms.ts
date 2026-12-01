import { queryOptions, useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import {
  fetchMonthlyForm,
  fetchMyMonthlyForms,
  type MonthlyForm,
  type MonthlyFormInput,
  saveMonthlyForm,
  submitMonthlyForm,
} from '@/lib/api/monthlyForms'
import { monthlyFormKeys, serviceUserKeys } from '@/lib/api/queryKeys'
import { fetchServiceUsers } from '@/lib/api/serviceUsers'

export const myMonthlyFormsQuery = () =>
  queryOptions({
    queryKey: monthlyFormKeys.me(),
    queryFn: fetchMyMonthlyForms,
  })

export const monthlyFormQuery = (linkId: string, reference: string) =>
  queryOptions({
    queryKey: monthlyFormKeys.detail(linkId, reference),
    queryFn: () => fetchMonthlyForm(linkId, reference),
    // o editor guarda a própria cópia; recarregar em segundo plano não chegaria nele
    staleTime: Infinity,
  })

export const serviceUsersQuery = () =>
  queryOptions({
    queryKey: serviceUserKeys.all,
    queryFn: fetchServiceUsers,
    staleTime: 5 * 60_000,
  })

export function useMyMonthlyForms() {
  return useSuspenseQuery(myMonthlyFormsQuery()).data
}

export function useMonthlyForm(linkId: string, reference: string) {
  return useSuspenseQuery(monthlyFormQuery(linkId, reference)).data
}

export function useServiceUsers() {
  return useQuery(serviceUsersQuery())
}

function useUpdateFormCache() {
  const queryClient = useQueryClient()
  return (form: MonthlyForm) => {
    queryClient.setQueryData(monthlyFormKeys.detail(form.linkId, form.reference), form)
    queryClient.invalidateQueries({ queryKey: monthlyFormKeys.me() })
  }
}

export function useSaveMonthlyForm(linkId: string, reference: string) {
  const updateCache = useUpdateFormCache()
  return useMutation({
    mutationFn: (input: MonthlyFormInput) => saveMonthlyForm(linkId, reference, input),
    onSuccess: updateCache,
  })
}

/** Salva as últimas alterações e depois envia (o back só envia o que está gravado). */
export function useSubmitMonthlyForm(linkId: string, reference: string) {
  const updateCache = useUpdateFormCache()
  return useMutation({
    mutationFn: async (input: MonthlyFormInput) => {
      const saved = await saveMonthlyForm(linkId, reference, input)
      if (!saved.id) throw new Error('A ficha não foi salva.')
      return submitMonthlyForm(saved.id)
    },
    onSuccess: updateCache,
  })
}
