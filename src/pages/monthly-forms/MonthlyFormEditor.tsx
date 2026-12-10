import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { IconPending } from '@/components/ui/icons'
import { ApiError } from '@/lib/api/errors'
import type { FormRow, MonthlyForm, MonthlyFormInput, PractitionerLink } from '@/lib/api/monthlyForms'
import type { SessionWithoutRecord } from '@/lib/api/sessionRecords'
import { MIN_TEXT_TO_SUBMIT } from '@/lib/api/sessionRecords'
import { useSaveMonthlyForm, useServiceUsers, useSubmitMonthlyForm } from '@/lib/hooks/useMonthlyForms'
import { useProfile } from '@/lib/hooks/useProfile'
import { mySessionRecordsQuery, useSubmitSessionRecordDrafts } from '@/lib/hooks/useSessionRecords'
import { useToast } from '@/lib/hooks/useToast'
import { linkDescription, linkLabel } from '@/lib/monthlyFormLabels'
import { formatDateBR, formatDateTimeBR, formatReference, localToday } from '@/lib/utils'
import { PractitionerRecordDialog } from '../session-records/components/RecordDialogs'
import { SessionRecordModal } from '../session-records/components/SessionRecordModal'
import { FormStatusBadge } from './components/FormStatusBadge'
import { SessionsCard } from './components/SessionsCard'
import { SubmitFooter } from './components/SubmitFooter'
import { type FormError, sessionRecordErrors, validateMonthlyForm } from './validateMonthlyForm'

const toInput = (form: MonthlyForm): MonthlyFormInput => ({
  noSessions: form.noSessions,
  noSessionsReason: form.noSessionsReason,
  rows: form.rows,
})

function serverErrorsOf(error: unknown): FormError[] | null {
  if (!(error instanceof ApiError) || error.status !== 422) return null
  const errors = error.body?.errors
  return Array.isArray(errors) ? (errors as FormError[]) : null
}

interface Props {
  form: MonthlyForm
  link: PractitionerLink
  /** A pessoa tem mais de um vínculo ativo: mostra o atalho para a ficha do outro. */
  canSwitchLink?: boolean
}

/** Edita uma cópia da ficha; a do servidor só muda ao salvar/enviar e então substitui esta. */
export function MonthlyFormEditor({ form, link, canSwitchLink = false }: Props) {
  const navigate = useNavigate()
  const showToast = useToast()
  const { person } = useProfile()
  const { data: serviceUsers = [] } = useServiceUsers()
  const save = useSaveMonthlyForm(form.linkId, form.reference)
  const submit = useSubmitMonthlyForm(form.linkId, form.reference)
  const submitDrafts = useSubmitSessionRecordDrafts()
  // texto dos rascunhos: o que for curto demais barra o envio antes de clicar
  const { data: myRecords } = useQuery(mySessionRecordsQuery())
  const shortDraftIds = useMemo(
    () =>
      new Set(
        (myRecords?.records ?? [])
          .filter((record) => record.status === 'draft' && record.text.trim().length < MIN_TEXT_TO_SUBMIT)
          .map((record) => record.id),
      ),
    [myRecords],
  )

  const [draft, setDraft] = useState<MonthlyFormInput>(() => toInput(form))
  const [serverErrors, setServerErrors] = useState<FormError[]>([])
  /** Prontuário aberto pela data: o que já existe (pelo id) ou um novo para a sessão. */
  const [openRecord, setOpenRecord] = useState<{ recordId: string } | { session: SessionWithoutRecord } | null>(null)

  /** Erros que impedem salvar (e, com eles, abrir o prontuário de uma data nova). */
  const localErrors = useMemo(() => validateMonthlyForm(draft, form.reference), [draft, form.reference])
  const errors = useMemo(() => {
    // prontuário que falta só impede o envio: o rascunho continua podendo ser salvo
    const sessionsOfRow = (rowId: string) => form.rows.find((row) => row.id === rowId)?.sessions ?? []
    // prontuário em rascunho não barra: ele vai junto quando a ficha é enviada
    const records = sessionRecordErrors(draft, form.reference, sessionsOfRow, (id) => shortDraftIds.has(id)).filter(
      (error) => error.code !== 'SESSION_RECORD_DRAFT',
    )
    const all = [...localErrors, ...records]
    const seen = new Set(all.map((error) => `${error.target}|${error.code}`))
    return [...all, ...serverErrors.filter((error) => !seen.has(`${error.target}|${error.code}`))]
  }, [localErrors, draft, form.reference, form.rows, serverErrors, shortDraftIds])

  /** Rascunhos de prontuário das datas que estão na ficha: são enviados junto com ela. */
  const draftRecordIds = useMemo(() => {
    if (draft.noSessions) return []
    return draft.rows.flatMap((row) => {
      const sessions = form.rows.find((saved) => saved.id === row.id)?.sessions ?? []
      return sessions
        .filter((session) => session.recordStatus === 'draft' && session.recordId && row.dates.includes(session.date))
        .map((session) => session.recordId as string)
    })
  }, [draft, form.rows])

  const hasUnsavedChanges = form.id === null || JSON.stringify(draft) !== JSON.stringify(toInput(form))
  const readOnly = !form.editable

  function change(next: Partial<MonthlyFormInput>) {
    setDraft((current) => ({ ...current, ...next }))
    setServerErrors([])
  }

  function handleError(error: unknown) {
    const fromServer = serverErrorsOf(error)
    if (fromServer) setServerErrors(fromServer)
    else showToast(error instanceof Error ? error.message : 'Não foi possível salvar.')
  }

  /** As sessões vêm da ficha do servidor: data marcada e não salva ainda não tem sessão (nem prontuário). */
  const sessionsOf = (rowId: string) => form.rows.find((row) => row.id === rowId)?.sessions ?? []

  function openSession(row: FormRow, date: string) {
    const session = sessionsOf(row.id).find((existing) => existing.date === date)
    if (session?.recordId) {
      setOpenRecord({ recordId: session.recordId })
      return
    }
    if (date > localToday()) {
      showToast('A sessão ainda não aconteceu: o prontuário fica para depois dela.')
      return
    }
    if (session) {
      openNewRecord(row, date, session.id)
      return
    }
    // Data ainda não salva: salva o rascunho da ficha e já abre o prontuário da sessão criada.
    if (localErrors.length > 0) {
      showToast('Corrija os erros da ficha para escrever o prontuário desta sessão.')
      return
    }
    save.mutate(draft, {
      onSuccess: (saved) => {
        setDraft(toInput(saved))
        const savedRow = saved.rows.find((existing) => existing.serviceUserId === row.serviceUserId && existing.modality === row.modality)
        const created = savedRow?.sessions.find((existing) => existing.date === date)
        if (created && savedRow) openNewRecord(savedRow, date, created.id)
        else showToast('Rascunho salvo.')
      },
      onError: handleError,
    })
  }

  function openNewRecord(row: FormRow, date: string, sessionId: string) {
    setOpenRecord({
      session: {
        sessionId,
        date,
        serviceUserId: row.serviceUserId,
        serviceUserName: row.serviceUserName,
        modality: row.modality,
        supervisorName: link.supervisorName,
      },
    })
  }

  function handleSave() {
    save.mutate(draft, {
      onSuccess: (saved) => {
        setDraft(toInput(saved))
        showToast('Rascunho salvo.')
      },
      onError: handleError,
    })
  }

  async function handleSubmit() {
    const drafts = draftRecordIds.length
    try {
      // primeiro os rascunhos: se algum não puder ir (texto curto), nada é enviado e a ficha continua aberta
      if (drafts > 0) await submitDrafts.mutateAsync(draftRecordIds)
      await submit.mutateAsync(draft)
    } catch (error) {
      handleError(error)
      return
    }
    const withRecords = drafts === 0 ? '' : drafts === 1 ? ' com 1 prontuário' : ` com ${drafts} prontuários`
    showToast(`Ficha de ${formatReference(form.reference)} enviada${withRecords} para ${link.supervisorName ?? 'o supervisor'}.`)
    navigate({ to: '/monthly-forms' })
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-sepa-700 dark:text-sepa-200">Ficha de Acompanhamento Mensal</p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-slate-900 first-letter:uppercase dark:text-slate-50">
            {formatReference(form.reference)}
          </h1>
          {canSwitchLink ? (
            <>
              <p className="mt-1 text-base font-medium text-slate-800 dark:text-slate-100">{linkLabel(link)}</p>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                {[person.name, link.supervisorName && `Supervisão: ${link.supervisorName}`].filter(Boolean).join(' · ')} ·{' '}
                <Link to="/monthly-forms/new" className="font-medium text-sepa-700 hover:underline dark:text-sepa-200">
                  Trocar vínculo
                </Link>
              </p>
            </>
          ) : (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {person.name} · {linkDescription(link)}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          {!readOnly ? (
            <span className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
              <IconPending size={18} /> Envio até <strong className="font-semibold">{formatDateBR(form.deadline)}</strong>
            </span>
          ) : (
            form.submittedAt && (
              <span className="text-sm text-slate-600 dark:text-slate-300">Enviada em {formatDateTimeBR(form.submittedAt)}</span>
            )
          )}
          <FormStatusBadge status={form.status} />
        </div>
      </div>

      {form.status === 'returned' && (
        <div className="mb-4">
          <Alert tone="warning" title="Ficha devolvida para correção">
            {form.returnReason ?? 'O supervisor pediu correções.'} Corrija e envie de novo.
          </Alert>
        </div>
      )}

      <SessionsCard
        reference={form.reference}
        rows={draft.rows}
        serviceUsers={serviceUsers}
        errors={readOnly ? [] : errors}
        disabled={readOnly}
        noSessions={draft.noSessions}
        noSessionsReason={draft.noSessionsReason}
        onNoSessionsChange={(noSessions) => change({ noSessions })}
        onNoSessionsReasonChange={(noSessionsReason) => change({ noSessionsReason })}
        onRowsChange={(rows) => change({ rows })}
        records={{ sessionsOf, onOpen: openSession, showDraft: true, isShortDraft: (id) => shortDraftIds.has(id) }}
      />

      {openRecord &&
        ('recordId' in openRecord ? (
          <PractitionerRecordDialog recordId={openRecord.recordId} onClose={() => setOpenRecord(null)} />
        ) : (
          <SessionRecordModal session={openRecord.session} onClose={() => setOpenRecord(null)} />
        ))}

      {!readOnly && (
        <div className="sticky bottom-0 -mx-4 mt-6 border-t border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-12 lg:px-12 xl:-mx-16 xl:px-16 dark:border-slate-800 dark:bg-slate-950/90">
          <SubmitFooter
            errors={errors}
            supervisorName={link.supervisorName}
            hasUnsavedChanges={hasUnsavedChanges}
            isSaving={save.isPending}
            isSubmitting={submit.isPending || submitDrafts.isPending}
            draftRecordCount={draftRecordIds.length}
            onSave={handleSave}
            onSubmit={handleSubmit}
          />
        </div>
      )}
    </>
  )
}
