import { Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { IconArrowBack, IconPending, IconSuccess } from '@/components/ui/icons'
import type { ReturnFormInput } from '@/lib/api/review'
import { useReturnForm, useReviewForm, useValidateForm } from '@/lib/hooks/useReview'
import { useToast } from '@/lib/hooks/useToast'
import { FORM_EVENT_LABELS, linkLabel } from '@/lib/monthlyFormLabels'
import { firstName, formatDateBR, formatDateTimeBR, formatDayMonth, formatReference, initials } from '@/lib/utils'
import { FormStatusBadge } from '../monthly-forms/components/FormStatusBadge'
import { SessionsCard } from '../monthly-forms/components/SessionsCard'
import { SupervisorRecordDialog } from '../session-records/components/RecordDialogs'
import { ReturnFormModal } from './components/ReturnFormModal'

const ignore = () => {}

export function ReviewFormPage({ formId }: { formId: string }) {
  const navigate = useNavigate()
  const showToast = useToast()
  const reviewed = useReviewForm(formId)
  const validate = useValidateForm(formId)
  const returnForm = useReturnForm(formId)
  const [isReturning, setIsReturning] = useState(false)
  const [openRecordId, setOpenRecordId] = useState<string | null>(null)

  const { form, practitionerName, roomException } = reviewed
  const name = firstName(practitionerName)
  const role = reviewed.linkType === 'extension' ? 'Extensionista' : 'Estagiário(a)'
  const month = formatReference(form.reference)
  const serviceUserCount = new Set(form.rows.map((row) => row.serviceUserId)).size
  const awaiting = form.status === 'awaitingSupervisor'
  const isBusy = validate.isPending || returnForm.isPending
  const sessionsOf = (rowId: string) => form.rows.find((row) => row.id === rowId)?.sessions ?? []
  const sessions = form.rows.flatMap((row) => row.sessions)
  const validatedRecords = sessions.filter((session) => session.recordStatus === 'validated').length
  // para o supervisor, rascunho aparece sem situação: as duas coisas contam como "sem prontuário enviado"
  const withoutRecord = form.rows
    .map((row) => ({
      name: row.serviceUserName,
      dates: row.sessions.filter((session) => !session.recordStatus).map((session) => session.date),
    }))
    .filter((row) => row.dates.length > 0)
  // devolvido e não corrigido: validar a ficha aprovaria o que foi pedido para corrigir
  const returnedRecords = form.rows
    .map((row) => ({
      name: row.serviceUserName,
      dates: row.sessions.filter((session) => session.recordStatus === 'returned').map((session) => session.date),
    }))
    .filter((row) => row.dates.length > 0)
  const awaitingRecords = sessions.filter((session) => session.recordStatus === 'awaitingSupervisor').length
  const canValidate = withoutRecord.length === 0 && returnedRecords.length === 0
  const describe = (rows: { name: string; dates: string[] }[]) =>
    rows.map((row) => `${row.name} (${[...row.dates].sort().map(formatDayMonth).join(', ')})`).join('; ')
  const blockers = [
    withoutRecord.length > 0 && `Sessões sem prontuário enviado: ${describe(withoutRecord)}.`,
    returnedRecords.length > 0 && `Prontuários devolvidos, aguardando correção: ${describe(returnedRecords)}.`,
  ].filter((text): text is string => Boolean(text))

  function openSession(rowId: string, date: string) {
    const session = sessionsOf(rowId).find((existing) => existing.date === date)
    if (session?.recordId) setOpenRecordId(session.recordId)
    else showToast(`A sessão de ${formatDateBR(date)} ainda não tem prontuário enviado.`)
  }

  const handleError = (error: unknown) => showToast(error instanceof Error ? error.message : 'Não foi possível concluir. Tente de novo.')

  function handleValidate() {
    validate.mutate(undefined, {
      onSuccess: () => {
        showToast(
          awaitingRecords > 0
            ? `Ficha de ${name} validada, com ${awaitingRecords === 1 ? '1 prontuário' : `${awaitingRecords} prontuários`}.`
            : `Ficha de ${name} validada.`,
        )
        navigate({ to: '/review' })
      },
      onError: handleError,
    })
  }

  function handleReturn(input: ReturnFormInput) {
    returnForm.mutate(input, {
      onSuccess: () => {
        setIsReturning(false)
        showToast(`Ficha devolvida para ${name}.`)
        navigate({ to: '/review' })
      },
      onError: handleError,
    })
  }

  return (
    <>
      <Link
        to="/review"
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-sepa-700 hover:underline dark:text-sepa-200"
      >
        <IconArrowBack size={18} /> Voltar para a lista de fichas
      </Link>

      <section className="mb-6 rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-4">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-sepa-600 text-lg font-semibold text-white">
              {initials(practitionerName)}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-sepa-700 dark:text-sepa-200">
                Ficha mensal de <span className="first-letter:uppercase">{month}</span> · {role}
              </p>
              <h1 className="truncate text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">{practitionerName}</h1>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                {linkLabel({ type: reviewed.linkType, project: reviewed.project })}
                {roomException && (
                  <span title={`Concedida por ${roomException.supervisorName}`}>
                    {' '}
                    · Salas liberadas até {formatDateBR(roomException.validUntil)}
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {awaiting && (
              <span className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                <IconPending size={18} /> Validar até <strong className="font-semibold">{formatDateBR(reviewed.reviewDeadline)}</strong>
              </span>
            )}
            <FormStatusBadge status={form.status} />
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-b-xl border-t border-slate-100 bg-slate-100 sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-800">
          {[
            { label: 'Mês', value: <span className="first-letter:uppercase">{month}</span> },
            { label: 'Enviada em', value: form.submittedAt ? formatDateTimeBR(form.submittedAt) : '—' },
            {
              label: 'Atendimentos',
              value: form.noSessions
                ? 'Nenhum no mês'
                : `${serviceUserCount} ${serviceUserCount === 1 ? 'paciente' : 'pacientes'} · ${sessions.length} ${sessions.length === 1 ? 'sessão' : 'sessões'}`,
            },
            { label: 'Prontuários validados', value: sessions.length ? `${validatedRecords} de ${sessions.length}` : '—' },
          ].map((item) => (
            <div key={item.label} className="bg-white px-4 py-3 sm:px-5 dark:bg-slate-900">
              <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">{item.label}</dt>
              <dd className="mt-0.5 text-sm font-medium text-slate-900 tabular-nums dark:text-slate-50">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {form.status === 'returned' && (
        <div className="mb-4">
          <Alert tone="warning" title="Devolvida para correção">
            {form.returnReason ?? 'Aguardando a correção do atuante.'}
          </Alert>
        </div>
      )}
      {awaiting && blockers.length > 0 && (
        <div className="mb-4">
          <Alert tone="warning" title="Ainda não dá para validar">
            {blockers.length === 1 ? (
              <p>{blockers[0]}</p>
            ) : (
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                {blockers.map((blocker) => (
                  <li key={blocker}>{blocker}</li>
                ))}
              </ul>
            )}
            <p className="mt-1.5">
              {returnedRecords.length > 0 && withoutRecord.length === 0
                ? `Espere ${name} corrigir e reenviar, ou devolva a ficha.`
                : `Devolva a ficha para ${name} resolver.`}
            </p>
          </Alert>
        </div>
      )}

      <SessionsCard
        title={`Pacientes que ${name} atendeu em ${month}`}
        reference={form.reference}
        rows={form.rows}
        serviceUsers={[]}
        errors={[]}
        disabled
        noSessions={form.noSessions}
        noSessionsReason={form.noSessionsReason}
        onNoSessionsChange={ignore}
        onNoSessionsReasonChange={ignore}
        onRowsChange={ignore}
        records={{ sessionsOf, onOpen: (row, date) => openSession(row.id, date), showDraft: false }}
      />

      {openRecordId && <SupervisorRecordDialog recordId={openRecordId} onClose={() => setOpenRecordId(null)} />}

      <Card title="Histórico da ficha" className="mt-6">
        <ol className="flex flex-col gap-3 text-sm">
          {reviewed.history.map((event) => (
            <li key={`${event.type}-${event.occurredAt}`} className="flex flex-wrap gap-x-2">
              <span className="w-34 shrink-0 text-slate-500 tabular-nums dark:text-slate-400">{formatDateTimeBR(event.occurredAt)}</span>
              <span className="font-medium text-slate-900 dark:text-slate-50">{FORM_EVENT_LABELS[event.type]}</span>
              <span className="text-slate-500 dark:text-slate-400">por {event.authorName}</span>
              {event.description && <p className="basis-full pl-36 text-slate-600 dark:text-slate-300">{event.description}</p>}
            </li>
          ))}
        </ol>
      </Card>

      {awaiting && (
        <div className="sticky bottom-0 -mx-4 mt-6 border-t border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-12 lg:px-12 xl:-mx-16 xl:px-16 dark:border-slate-800 dark:bg-slate-950/90">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {!canValidate
                ? returnedRecords.length > 0
                  ? 'Só dá para validar quando os prontuários devolvidos forem corrigidos.'
                  : 'Só dá para validar quando todas as sessões tiverem prontuário enviado.'
                : awaitingRecords > 0
                  ? `Ao validar, ${awaitingRecords === 1 ? 'o prontuário que aguarda conferência também é validado' : `os ${awaitingRecords} prontuários que aguardam conferência também são validados`}. A ficha não pode mais ser alterada e conta para a liberação de salas de ${name}.`
                  : `Ao validar, a ficha não pode mais ser alterada e conta para a liberação de salas de ${name}.`}
            </p>
            <div className="grid shrink-0 grid-cols-2 gap-2 sm:flex">
              <Button variant="danger" onClick={() => setIsReturning(true)} disabled={isBusy}>
                Devolver para {name}
              </Button>
              <Button onClick={handleValidate} disabled={isBusy || !canValidate}>
                <IconSuccess size={18} />{' '}
                {validate.isPending
                  ? 'Validando…'
                  : awaitingRecords > 0
                    ? `Validar ficha e ${awaitingRecords === 1 ? '1 prontuário' : `${awaitingRecords} prontuários`}`
                    : `Validar ficha de ${name}`}
              </Button>
            </div>
          </div>
        </div>
      )}

      <ReturnFormModal
        open={isReturning}
        practitionerName={practitionerName}
        isSubmitting={returnForm.isPending}
        onClose={() => setIsReturning(false)}
        onConfirm={handleReturn}
      />
    </>
  )
}
