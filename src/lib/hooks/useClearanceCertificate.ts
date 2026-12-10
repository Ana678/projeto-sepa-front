import { queryOptions, useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import {
  fetchStudentHistory,
  fetchStudents,
  issueClearanceCertificate,
  markSipac,
  resolvePendency,
  type StudentHistory,
} from '@/lib/api/clearanceCertificate'
import { clearanceCertificateKeys } from '@/lib/api/queryKeys'

export const studentsQuery = () =>
  queryOptions({
    queryKey: clearanceCertificateKeys.students(),
    queryFn: fetchStudents,
  })

export const studentHistoryQuery = (id: string) =>
  queryOptions({
    queryKey: clearanceCertificateKeys.history(id),
    queryFn: () => fetchStudentHistory(id),
  })

export function useStudents() {
  return useSuspenseQuery(studentsQuery()).data
}

/** `null` não busca (nenhum discente escolhido). */
export function useStudentHistory(id: string | null) {
  return useQuery({ ...studentHistoryQuery(id ?? ''), enabled: id !== null })
}

/** A resposta já é o histórico atualizado: entra no cache e a lista refaz a contagem. */
function useUpdateHistory() {
  const queryClient = useQueryClient()
  return (history: StudentHistory) => {
    queryClient.setQueryData(clearanceCertificateKeys.history(history.id), history)
    queryClient.invalidateQueries({ queryKey: clearanceCertificateKeys.students() })
  }
}

export function useMarkSipac(id: string) {
  const updateHistory = useUpdateHistory()
  return useMutation({
    mutationFn: ({ year, inserted }: { year: number; inserted: boolean }) => markSipac(id, year, inserted),
    onSuccess: updateHistory,
  })
}

export function useResolvePendency(id: string) {
  const updateHistory = useUpdateHistory()
  return useMutation({
    mutationFn: (pendencyId: string) => resolvePendency(id, pendencyId),
    onSuccess: updateHistory,
  })
}

export function useIssueClearanceCertificate() {
  return useMutation({ mutationFn: (id: string) => issueClearanceCertificate(id) })
}
