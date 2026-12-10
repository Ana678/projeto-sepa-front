import { useEffect } from 'react'
import { useMySessionRecord, useSupervisedSessionRecord } from '@/lib/hooks/useSessionRecords'
import { useToast } from '@/lib/hooks/useToast'
import { ReviewSessionRecordModal } from './ReviewSessionRecordModal'
import { SessionRecordModal } from './SessionRecordModal'

interface Props {
  recordId: string
  onClose: () => void
}

/** Busca um prontuário pelo id (aberto pela data na ficha) e mostra para quem atendeu. */
export function PractitionerRecordDialog({ recordId, onClose }: Props) {
  const { data, error } = useMySessionRecord(recordId)
  useCloseOnError(error, onClose)
  return data ? <SessionRecordModal key={data.id} record={data} onClose={onClose} /> : null
}

/** Busca um prontuário pelo id (aberto pela data na ficha) e mostra para o supervisor. */
export function SupervisorRecordDialog({ recordId, onClose }: Props) {
  const { data, error } = useSupervisedSessionRecord(recordId)
  useCloseOnError(error, onClose)
  return data ? <ReviewSessionRecordModal key={data.id} record={data} onClose={onClose} /> : null
}

function useCloseOnError(error: Error | null, onClose: () => void) {
  const showToast = useToast()
  useEffect(() => {
    if (!error) return
    showToast(error.message)
    onClose()
  }, [error, onClose, showToast])
}
