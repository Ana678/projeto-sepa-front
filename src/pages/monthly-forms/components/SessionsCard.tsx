import { Textarea } from '@/components/ui/Field'
import type { FormRow, Modality } from '@/lib/api/monthlyForms'
import type { ServiceUserOption } from '@/lib/api/serviceUsers'
import { MODALITIES, MODALITY_LABELS } from '@/lib/monthlyFormLabels'
import type { FormError } from '../validateMonthlyForm'
import { AddServiceUser } from './AddServiceUser'
import { SessionRow } from './SessionRow'

interface Props {
  reference: string
  rows: FormRow[]
  serviceUsers: ServiceUserOption[]
  errors: FormError[]
  disabled: boolean
  noSessions: boolean
  noSessionsReason: string
  onNoSessionsChange: (value: boolean) => void
  onNoSessionsReasonChange: (value: string) => void
  onRowsChange: (rows: FormRow[]) => void
}

export function SessionsCard(props: Props) {
  const { reference, rows, serviceUsers, errors, disabled, noSessions, onRowsChange } = props
  const modalitiesInUse = MODALITIES.filter((modality) => rows.some((row) => row.modality === modality))
  const sessionCount = rows.reduce((sum, row) => sum + row.dates.length, 0)

  function addRow(modality: Modality, serviceUser: ServiceUserOption) {
    onRowsChange([
      ...rows,
      {
        id: crypto.randomUUID(),
        serviceUserId: serviceUser.id,
        serviceUserName: serviceUser.name,
        modality,
        status: 'ongoing',
        note: '',
        dates: [],
      },
    ])
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-4 sm:px-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">Atendimentos do mês</h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">Um usuário por linha. Cada data marcada é uma sessão.</p>
        </div>
        {!noSessions && (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            <strong className="text-slate-900 tabular-nums dark:text-slate-50">{rows.length}</strong> usuários ·{' '}
            <strong className="text-slate-900 tabular-nums dark:text-slate-50">{sessionCount}</strong> sessões
          </p>
        )}
      </header>

      {noSessions ? (
        <div className="border-t border-slate-100 px-5 py-4 dark:border-slate-800">
          <Textarea
            rows={3}
            disabled={disabled}
            aria-label="Por que não houve atendimentos?"
            placeholder="Por que não houve atendimentos? (ex.: férias, usuários em viagem)"
            value={props.noSessionsReason}
            onChange={(event) => props.onNoSessionsReasonChange(event.target.value)}
          />
        </div>
      ) : (
        modalitiesInUse.map((modality) => {
          const modalityRows = rows.filter((row) => row.modality === modality)
          return (
            <div key={modality} className="border-t border-slate-100 dark:border-slate-800">
              <p className="bg-slate-50 px-5 py-2 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:bg-slate-800/40 dark:text-slate-400">
                {MODALITY_LABELS[modality]} <span className="font-normal">· {modalityRows.length}</span>
              </p>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {modalityRows.map((row) => (
                  <SessionRow
                    key={row.id}
                    row={row}
                    reference={reference}
                    disabled={disabled}
                    errors={errors.filter((error) => error.target === row.id).map((error) => error.message)}
                    onChange={(changed) => onRowsChange(rows.map((existing) => (existing.id === changed.id ? changed : existing)))}
                    onRemove={() => onRowsChange(rows.filter((existing) => existing.id !== row.id))}
                  />
                ))}
              </ul>
            </div>
          )
        })
      )}

      {!disabled && (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
          {!noSessions ? <AddServiceUser serviceUsers={serviceUsers} existingRows={rows} onAdd={addRow} /> : <span />}
          <label className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <input
              type="checkbox"
              checked={noSessions}
              onChange={(event) => props.onNoSessionsChange(event.target.checked)}
              className="size-4 accent-sepa-600"
            />
            Não houve atendimentos neste mês
          </label>
        </footer>
      )}
    </section>
  )
}
