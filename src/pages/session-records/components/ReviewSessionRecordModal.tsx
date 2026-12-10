import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Label, Textarea } from '@/components/ui/Field'
import { Icon, IconSuccess } from '@/components/ui/icons'
import { Modal } from '@/components/ui/Modal'
import type { SessionRecord } from '@/lib/api/sessionRecords'
import { useReturnSessionRecord, useValidateSessionRecord } from '@/lib/hooks/useSessionRecords'
import { useToast } from '@/lib/hooks/useToast'
import { MODALITY_LABELS } from '@/lib/monthlyFormLabels'
import { firstName, formatDateBR } from '@/lib/utils'
import { HistoryAside, PreviousRecords, RecordDocument, RecordLayout, SessionDetails } from './RecordLayout'

interface Props {
  record: SessionRecord
  onClose: () => void
}

/** Supervisor lê o prontuário e valida ou devolve com comentário (obrigatório na devolução). */
export function ReviewSessionRecordModal({ record, onClose }: Props) {
  const showToast = useToast()
  const validate = useValidateSessionRecord()
  const returnRecord = useReturnSessionRecord()
  const [comment, setComment] = useState('')
  const [triedReturn, setTriedReturn] = useState(false)
  const awaiting = record.status === 'awaitingSupervisor'
  const isBusy = validate.isPending || returnRecord.isPending
  const name = firstName(record.practitionerName)

  const handleError = (error: unknown) => showToast(error instanceof Error ? error.message : 'Não foi possível concluir. Tente de novo.')

  function handleReturn() {
    setTriedReturn(true)
    if (!comment.trim()) return
    returnRecord.mutate(
      { id: record.id, comment },
      {
        onSuccess: () => {
          showToast(`Prontuário devolvido para ${name} com seu comentário.`)
          onClose()
        },
        onError: handleError,
      },
    )
  }

  function handleValidate() {
    validate.mutate(
      { id: record.id, comment },
      {
        onSuccess: () => {
          showToast(`Prontuário de ${formatDateBR(record.date)} validado.`)
          onClose()
        },
        onError: handleError,
      },
    )
  }

  return (
    <Modal
      open
      cancel={awaiting ? { disabled: isBusy } : undefined}
      onClose={onClose}
      size="xl"
      title={`Prontuário · ${record.serviceUserName}`}
      description={`${record.practitionerName} · sessão de ${formatDateBR(record.date)} · ${MODALITY_LABELS[record.modality]}`}
      actions={
        awaiting ? (
          <>
            <Button variant="danger" onClick={handleReturn} disabled={isBusy}>
              <Icon name="undo" size={18} /> {returnRecord.isPending ? 'Devolvendo…' : 'Devolver com comentário'}
            </Button>
            <Button onClick={handleValidate} disabled={isBusy}>
              <IconSuccess size={18} /> {validate.isPending ? 'Validando…' : 'Validar'}
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={onClose}>
            Fechar
          </Button>
        )
      }
    >
      <RecordLayout
        main={
          <div className="flex flex-col gap-6">
            <RecordDocument text={record.text} />
            {awaiting && (
              <div className="mx-auto w-full max-w-3xl border-t border-slate-100 pt-5 dark:border-slate-800">
                <Label htmlFor="session-record-comment">Comentário para {name}</Label>
                <Textarea
                  id="session-record-comment"
                  rows={3}
                  maxLength={2000}
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Obrigatório para devolver: o que precisa ser corrigido. Opcional ao validar."
                />
                {triedReturn && !comment.trim() && (
                  <p className="mt-1 text-xs font-medium text-red-700 dark:text-red-300">
                    Para devolver, diga o que precisa ser corrigido.
                  </p>
                )}
              </div>
            )}
          </div>
        }
        aside={
          <>
            <SessionDetails session={record} status={record.status} />
            <HistoryAside events={record.events} />
            <PreviousRecords serviceUserId={record.serviceUserId} before={record.date} viewer="supervisor" />
          </>
        }
      />
    </Modal>
  )
}
