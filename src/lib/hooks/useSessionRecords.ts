import { queryOptions, useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { monthlyFormKeys, reviewKeys, sessionRecordKeys } from '@/lib/api/queryKeys'
import {
  createSessionRecord,
  fetchMySessionRecord,
  fetchMySessionRecords,
  fetchSupervisedSessionRecord,
  fetchSupervisedSessionRecords,
  returnSessionRecord,
  type SaveSessionRecordInput,
  submitSessionRecordDrafts,
  updateSessionRecord,
  validateSessionRecord,
} from '@/lib/api/sessionRecords'

export const mySessionRecordsQuery = () =>
  queryOptions({
    queryKey: sessionRecordKeys.mine(),
    queryFn: fetchMySessionRecords,
  })

export const supervisedSessionRecordsQuery = () =>
  queryOptions({
    queryKey: sessionRecordKeys.supervised(),
    queryFn: fetchSupervisedSessionRecords,
  })

export function useMySessionRecords() {
  return useSuspenseQuery(mySessionRecordsQuery()).data
}

export function useSupervisedSessionRecords() {
  return useSuspenseQuery(supervisedSessionRecordsQuery()).data
}

/** Um prontuário só, aberto pela data na ficha. `null` não busca. */
export function useMySessionRecord(id: string | null) {
  return useQuery({
    queryKey: sessionRecordKeys.mineDetail(id ?? ''),
    queryFn: () => fetchMySessionRecord(id as string),
    enabled: id !== null,
  })
}

export function useSupervisedSessionRecord(id: string | null) {
  return useQuery({
    queryKey: sessionRecordKeys.supervisedDetail(id ?? ''),
    queryFn: () => fetchSupervisedSessionRecord(id as string),
    enabled: id !== null,
  })
}

/** O prontuário aparece nas listas e nas datas da ficha (de quem atendeu e do supervisor). */
function useRefreshAfterChange() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: sessionRecordKeys.all })
    queryClient.invalidateQueries({ queryKey: monthlyFormKeys.all })
    queryClient.invalidateQueries({ queryKey: reviewKeys.all })
  }
}

/** Cria (sem `id`) ou atualiza o prontuário. */
export function useSaveSessionRecord() {
  const refresh = useRefreshAfterChange()
  return useMutation({
    mutationFn: ({ id, sessionId, input }: { id?: string; sessionId: string; input: SaveSessionRecordInput }) =>
      id ? updateSessionRecord(id, input) : createSessionRecord(sessionId, input),
    onSuccess: refresh,
  })
}

export function useSubmitSessionRecordDrafts() {
  const refresh = useRefreshAfterChange()
  return useMutation({
    mutationFn: (ids: string[]) => submitSessionRecordDrafts(ids),
    onSuccess: refresh,
  })
}

export function useValidateSessionRecord() {
  const refresh = useRefreshAfterChange()
  return useMutation({
    mutationFn: ({ id, comment }: { id: string; comment: string }) => validateSessionRecord(id, comment),
    onSuccess: refresh,
  })
}

export function useReturnSessionRecord() {
  const refresh = useRefreshAfterChange()
  return useMutation({
    mutationFn: ({ id, comment }: { id: string; comment: string }) => returnSessionRecord(id, comment),
    onSuccess: refresh,
  })
}
