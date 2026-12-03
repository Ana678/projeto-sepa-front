import { Link, useNavigate } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { IconPending } from '@/components/ui/icons'
import { ApiError } from '@/lib/api/errors'
import type { MonthlyForm, MonthlyFormInput, PractitionerLink } from '@/lib/api/monthlyForms'
import { useSaveMonthlyForm, useServiceUsers, useSubmitMonthlyForm } from '@/lib/hooks/useMonthlyForms'
import { useProfile } from '@/lib/hooks/useProfile'
import { useToast } from '@/lib/hooks/useToast'
import { linkDescription, linkLabel } from '@/lib/monthlyFormLabels'
import { formatDateBR, formatDateTimeBR, formatReference } from '@/lib/utils'
import { FormStatusBadge } from './components/FormStatusBadge'
import { SessionsCard } from './components/SessionsCard'
import { SubmitFooter } from './components/SubmitFooter'
import { type FormError, validateMonthlyForm } from './validateMonthlyForm'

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

  const [draft, setDraft] = useState<MonthlyFormInput>(() => toInput(form))
  const [serverErrors, setServerErrors] = useState<FormError[]>([])

  const localErrors = useMemo(() => validateMonthlyForm(draft, form.reference), [draft, form.reference])
  const errors = useMemo(() => {
    const seen = new Set(localErrors.map((error) => `${error.target}|${error.code}`))
    return [...localErrors, ...serverErrors.filter((error) => !seen.has(`${error.target}|${error.code}`))]
  }, [localErrors, serverErrors])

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

  function handleSave() {
    save.mutate(draft, {
      onSuccess: (saved) => {
        setDraft(toInput(saved))
        showToast('Rascunho salvo.')
      },
      onError: handleError,
    })
  }

  function handleSubmit() {
    submit.mutate(draft, {
      onSuccess: () => {
        showToast(`Ficha de ${formatReference(form.reference)} enviada para ${link.supervisorName ?? 'o supervisor'}.`)
        navigate({ to: '/monthly-forms' })
      },
      onError: handleError,
    })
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
          {!readOnly && (
            <span className="inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
              <IconPending size={18} /> Envio até <strong className="font-semibold">{formatDateBR(form.deadline)}</strong>
            </span>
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
      {readOnly && (
        <div className="mb-4">
          <Alert tone="info" title={form.status === 'validated' ? 'Ficha validada' : 'Ficha enviada'}>
            {form.submittedAt ? `Enviada em ${formatDateTimeBR(form.submittedAt)}. ` : ''}
            {form.status === 'validated'
              ? 'O supervisor validou esta ficha.'
              : 'Aguardando a conferência do supervisor; não dá mais para alterar.'}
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
      />

      {!readOnly && (
        <div className="sticky bottom-0 -mx-4 mt-6 border-t border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-12 lg:px-12 xl:-mx-16 xl:px-16 dark:border-slate-800 dark:bg-slate-950/90">
          <SubmitFooter
            errors={errors}
            supervisorName={link.supervisorName}
            hasUnsavedChanges={hasUnsavedChanges}
            isSaving={save.isPending}
            isSubmitting={submit.isPending}
            onSave={handleSave}
            onSubmit={handleSubmit}
          />
        </div>
      )}
    </>
  )
}
