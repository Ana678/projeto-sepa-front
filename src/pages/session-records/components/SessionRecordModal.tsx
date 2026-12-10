import { useEffect, useRef, useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Label, Textarea } from '@/components/ui/Field'
import { IconSave, IconSend } from '@/components/ui/icons'
import { Modal } from '@/components/ui/Modal'
import { SelectMenu } from '@/components/ui/SelectMenu'
import { MIN_TEXT_TO_SUBMIT, type SessionRecord, type SessionWithoutRecord } from '@/lib/api/sessionRecords'
import { useSaveSessionRecord } from '@/lib/hooks/useSessionRecords'
import { useToast } from '@/lib/hooks/useToast'
import { MODALITY_LABELS } from '@/lib/monthlyFormLabels'
import { lastReturn } from '@/lib/sessionRecordLabels'
import { cn, formatDateBR, formatDateTimeBR } from '@/lib/utils'
import { HistoryAside, PreviousRecords, RecordDocument, RecordLayout, SessionDetails } from './RecordLayout'

interface Props {
  onClose: () => void
  /** Prontuário que já existe: abre para ler ou corrigir. */
  record?: SessionRecord
  /** Novo prontuário de uma sessão já escolhida (aberto pela data na ficha). */
  session?: SessionWithoutRecord
  /** Novo prontuário: quem atendeu escolhe entre as sessões das fichas que ainda não têm. */
  choices?: SessionWithoutRecord[]
}

/** Espera depois da última tecla antes de salvar o rascunho sozinho. */
const AUTOSAVE_DELAY_MS = 2500

type SaveState = { kind: 'idle' } | { kind: 'dirty' } | { kind: 'saving' } | { kind: 'saved'; at: Date } | { kind: 'error' }

const timeOf = (date: Date) => date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

/**
 * Quem atendeu escreve o prontuário de uma sessão. Tela grande, porque o texto costuma ser longo; o rascunho se salva
 * sozinho (e ao fechar), então nada se perde. Enviar manda ao supervisor; o que voltou é corrigido e reenviado aqui.
 */
export function SessionRecordModal({ onClose, record, session, choices = [] }: Props) {
  const showToast = useToast()
  const save = useSaveSessionRecord()
  const editable = !record || record.status === 'draft' || record.status === 'returned'

  const [sessionId, setSessionId] = useState(record?.sessionId ?? session?.sessionId ?? '')
  const [text, setText] = useState(record?.text ?? '')
  const [reply, setReply] = useState('')
  const [tried, setTried] = useState(false)
  /** Id do prontuário salvo: nasce no primeiro salvamento automático de um prontuário novo. */
  const [recordId, setRecordId] = useState(record?.id)
  const [saveState, setSaveState] = useState<SaveState>({ kind: 'idle' })
  const lastSaved = useRef(record?.text.trim() ?? '')

  const chosen = record ?? session ?? choices.find((choice) => choice.sessionId === sessionId)
  const supervisorName = chosen?.supervisorName ?? 'o supervisor'
  const returned = record?.status === 'returned' ? lastReturn(record) : undefined
  const trimmed = text.trim()
  const isDirty = trimmed !== lastSaved.current
  const tooShort = trimmed.length < MIN_TEXT_TO_SUBMIT

  /** Salva o rascunho sem fechar (automático, Ctrl+S ou o botão). Texto vazio não vira rascunho. */
  const saveDraft = (options?: { afterSave?: () => void }) => {
    if (!editable || !sessionId || !trimmed || trimmed === lastSaved.current || save.isPending) {
      options?.afterSave?.()
      return
    }
    setSaveState({ kind: 'saving' })
    save.mutate(
      { id: recordId, sessionId, input: { text: trimmed, submit: false } },
      {
        onSuccess: (saved) => {
          lastSaved.current = trimmed
          setRecordId(saved.id)
          setSaveState({ kind: 'saved', at: new Date() })
          options?.afterSave?.()
        },
        onError: (error) => {
          setSaveState({ kind: 'error' })
          showToast(error instanceof Error ? error.message : 'Não foi possível salvar o rascunho.')
        },
      },
    )
  }

  // a versão mais recente de saveDraft, para os efeitos não reiniciarem a cada renderização
  const saveDraftRef = useRef(saveDraft)
  saveDraftRef.current = saveDraft

  // salvamento automático: alguns segundos depois de parar de digitar
  useEffect(() => {
    if (!editable || !isDirty || !trimmed || !sessionId) return
    setSaveState((current) => (current.kind === 'dirty' ? current : { kind: 'dirty' }))
    const timer = setTimeout(() => saveDraftRef.current(), AUTOSAVE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [editable, isDirty, trimmed, sessionId])

  useEffect(() => {
    if (!editable) return
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        saveDraftRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [editable])

  /** Fechar nunca perde texto: o que mudou vira rascunho antes. */
  function close() {
    if (editable && isDirty && trimmed && sessionId) {
      saveDraft({
        afterSave: () => {
          showToast('Rascunho do prontuário salvo.')
          onClose()
        },
      })
      return
    }
    onClose()
  }

  function send() {
    setTried(true)
    if (!sessionId || tooShort) return
    setSaveState({ kind: 'saving' })
    save.mutate(
      { id: recordId, sessionId, input: { text: trimmed, submit: true, reply } },
      {
        onSuccess: (saved) => {
          showToast(`Prontuário de ${formatDateBR(saved.date)} enviado para ${supervisorName}.`)
          onClose()
        },
        onError: (error) => {
          setSaveState({ kind: 'error' })
          showToast(error instanceof Error ? error.message : 'Não foi possível enviar.')
        },
      },
    )
  }

  const title = chosen ? `Prontuário · ${chosen.serviceUserName}` : 'Registrar prontuário'
  const description = chosen
    ? `Sessão de ${formatDateBR(chosen.date)} · ${MODALITY_LABELS[chosen.modality]}`
    : 'Uma sessão por prontuário: escolha a sessão declarada na ficha e escreva as anotações.'

  return (
    <Modal
      open
      onClose={close}
      size="xl"
      title={title}
      description={description}
      actions={
        editable ? (
          <>
            <Button variant="secondary" onClick={close} disabled={save.isPending} className="mr-auto">
              Fechar
            </Button>
            <SaveStatus state={saveState} />
            <Button variant="secondary" onClick={() => saveDraft()} disabled={save.isPending || !isDirty || !trimmed}>
              <IconSave size={18} /> Salvar rascunho
            </Button>
            <Button onClick={send} disabled={save.isPending || !sessionId}>
              <IconSend size={18} /> {record?.status === 'returned' ? 'Reenviar prontuário' : 'Enviar prontuário'}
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
          <div className="flex min-h-full flex-col gap-4">
            {returned && (
              <Alert tone="warning" title={`${returned.authorName} devolveu em ${formatDateTimeBR(returned.occurredAt)}`}>
                “{returned.comment}”
              </Alert>
            )}

            {!record && !session && (
              <div>
                {choices.length === 0 ? (
                  <Alert tone="info" title="Nenhuma sessão sem prontuário">
                    As sessões nascem na ficha do mês: marque a data lá e salve o rascunho. Depois ela aparece aqui.
                  </Alert>
                ) : (
                  <>
                    <SelectMenu
                      label="Sessão"
                      value={sessionId}
                      onChange={setSessionId}
                      placeholder="Escolha a sessão…"
                      disabled={recordId !== undefined}
                      options={choices.map((choice) => ({
                        value: choice.sessionId,
                        label: `${choice.serviceUserName} · ${formatDateBR(choice.date)}`,
                        description: MODALITY_LABELS[choice.modality],
                      }))}
                    />
                    {tried && !sessionId && <p className="mt-1 text-xs font-medium text-red-700 dark:text-red-300">Escolha a sessão.</p>}
                  </>
                )}
              </div>
            )}

            {editable ? (
              <div className="flex flex-1 flex-col">
                <Label htmlFor="session-record-text">Anotações da sessão</Label>
                <Textarea
                  id="session-record-text"
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  autoFocus={Boolean(chosen)}
                  disabled={!sessionId}
                  placeholder={
                    sessionId
                      ? 'O que foi trabalhado na sessão, intervenções, combinados para a próxima…'
                      : 'Escolha a sessão para escrever.'
                  }
                  aria-describedby="session-record-count"
                  className={cn(
                    'min-h-72 flex-1 resize-none px-4 py-3 text-base leading-relaxed',
                    tried && tooShort && 'border-red-400 dark:border-red-500',
                  )}
                />
                <div className="mt-1 flex items-start justify-between gap-3">
                  <p className="min-w-0 text-xs font-medium text-red-700 dark:text-red-300">
                    {tried && tooShort && `Escreva pelo menos ${MIN_TEXT_TO_SUBMIT} caracteres para enviar.`}
                  </p>
                  <p
                    id="session-record-count"
                    aria-live="polite"
                    className={cn(
                      'shrink-0 text-xs tabular-nums',
                      !tooShort
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : trimmed.length > 0 || tried
                          ? 'text-red-700 dark:text-red-300'
                          : 'text-slate-500 dark:text-slate-400',
                    )}
                  >
                    {tooShort ? `${trimmed.length} de ${MIN_TEXT_TO_SUBMIT} caracteres para enviar` : `${trimmed.length} caracteres`}
                  </p>
                </div>
                {record?.status === 'returned' && (
                  <div className="mt-4">
                    <Label htmlFor="session-record-reply">Resposta ao supervisor (opcional)</Label>
                    <Textarea
                      id="session-record-reply"
                      rows={2}
                      maxLength={2000}
                      value={reply}
                      onChange={(event) => setReply(event.target.value)}
                      placeholder="Ex.: incluí a intervenção e o combinado."
                    />
                  </div>
                )}
              </div>
            ) : (
              record && <RecordDocument text={record.text} />
            )}
          </div>
        }
        aside={
          <>
            {chosen && <SessionDetails session={chosen} status={record?.status} />}
            {record && <HistoryAside events={record.events} />}
            {chosen && <PreviousRecords serviceUserId={chosen.serviceUserId} before={chosen.date} viewer="practitioner" />}
          </>
        }
      />
    </Modal>
  )
}

function SaveStatus({ state }: { state: SaveState }) {
  const text =
    state.kind === 'saving'
      ? 'Salvando…'
      : state.kind === 'saved'
        ? `Rascunho salvo às ${timeOf(state.at)}`
        : state.kind === 'dirty'
          ? 'Alterações não salvas'
          : state.kind === 'error'
            ? 'Não foi possível salvar'
            : ''
  if (!text) return null
  return (
    <span
      aria-live="polite"
      className={cn(
        'hidden self-center text-xs sm:inline',
        state.kind === 'error' ? 'text-red-700 dark:text-red-300' : 'text-slate-500 dark:text-slate-400',
      )}
    >
      {text}
    </span>
  )
}
