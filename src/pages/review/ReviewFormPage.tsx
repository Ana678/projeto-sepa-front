import { Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { IconArrowBack, IconPending, IconSuccess } from '@/components/ui/icons'
import type { ReturnFormInput } from '@/lib/api/review'
import { useReturnForm, useReviewForm, useValidateForm } from '@/lib/hooks/useReview'
import { useToast } from '@/lib/hooks/useToast'
import { FORM_EVENT_LABELS, LINK_TYPE_LABELS } from '@/lib/monthlyFormLabels'
import { firstName, formatDateBR, formatDateTimeBR, formatReference } from '@/lib/utils'
import { FormStatusBadge } from '../monthly-forms/components/FormStatusBadge'
import { SessionsCard } from '../monthly-forms/components/SessionsCard'
import { ReturnFormModal } from './components/ReturnFormModal'

const ignore = () => {}

export function ReviewFormPage({ formId }: { formId: string }) {
  const navigate = useNavigate()
  const showToast = useToast()
  const reviewed = useReviewForm(formId)
  const validate = useValidateForm(formId)
  const returnForm = useReturnForm(formId)
  const [isReturning, setIsReturning] = useState(false)

  const { form, practitionerName, roomException } = reviewed
  const name = firstName(practitionerName)
  const awaiting = form.status === 'awaitingSupervisor'
  const isBusy = validate.isPending || returnForm.isPending

  const handleError = (error: unknown) => showToast(error instanceof Error ? error.message : 'Não foi possível concluir. Tente de novo.')

  function handleValidate() {
    validate.mutate(undefined, {
      onSuccess: () => {
        showToast(`Ficha de ${name} validada.`)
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
        <IconArrowBack size={18} /> Validar fichas
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-sepa-700 dark:text-sepa-200">Ficha de Acompanhamento Mensal</p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-slate-900 first-letter:uppercase dark:text-slate-50">
            {formatReference(form.reference)}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {[practitionerName, LINK_TYPE_LABELS[reviewed.linkType], reviewed.project].filter(Boolean).join(' · ')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {awaiting && (
            <span className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
              <IconPending size={18} /> Validar até <strong className="font-semibold">{formatDateBR(reviewed.reviewDeadline)}</strong>
            </span>
          )}
          <FormStatusBadge status={form.status} />
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-3">
        {form.status === 'returned' && (
          <Alert tone="warning" title="Devolvida para correção">
            {form.returnReason ?? 'Aguardando a correção do atuante.'}
          </Alert>
        )}
        {form.status === 'validated' && (
          <Alert tone="success" title="Ficha validada">
            Esta ficha já foi validada.
          </Alert>
        )}
        {roomException && (
          <Alert tone="info" title={`Exceção de salas até ${formatDateBR(roomException.validUntil)}`}>
            {roomException.supervisorName} permitiu que {name} use as salas enquanto corrige.
          </Alert>
        )}
      </div>

      <SessionsCard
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
      />

      <Card title="Histórico" className="mt-6">
        <ol className="flex flex-col gap-3 text-sm">
          {reviewed.history.map((event) => (
            <li key={`${event.type}-${event.occurredAt}`} className="flex flex-wrap gap-x-2">
              <span className="w-24 shrink-0 text-slate-500 tabular-nums dark:text-slate-400">{formatDateTimeBR(event.occurredAt)}</span>
              <span className="font-medium text-slate-900 dark:text-slate-50">{FORM_EVENT_LABELS[event.type]}</span>
              <span className="text-slate-500 dark:text-slate-400">por {event.authorName}</span>
              {event.description && <p className="basis-full pl-26 text-slate-600 dark:text-slate-300">{event.description}</p>}
            </li>
          ))}
        </ol>
      </Card>

      {awaiting && (
        <div className="sticky bottom-0 -mx-4 mt-6 border-t border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-12 lg:px-12 xl:-mx-16 xl:px-16 dark:border-slate-800 dark:bg-slate-950/90">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Ao validar, a ficha não pode mais ser alterada e conta para a liberação de salas de {name}.
            </p>
            <div className="grid shrink-0 grid-cols-2 gap-2 sm:flex">
              <Button variant="danger" onClick={() => setIsReturning(true)} disabled={isBusy}>
                Devolver para correção
              </Button>
              <Button onClick={handleValidate} disabled={isBusy}>
                <IconSuccess size={18} /> {validate.isPending ? 'Validando…' : 'Validar ficha'}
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
