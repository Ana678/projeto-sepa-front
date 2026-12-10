import { Textarea } from '@/components/ui/Field'
import type { FormRow, FormSession, Modality } from '@/lib/api/monthlyForms'
import type { ServiceUserOption } from '@/lib/api/serviceUsers'
import { MODALITIES, MODALITY_LABELS } from '@/lib/monthlyFormLabels'
import { SessionLegend } from '../../session-records/components/SessionLegend'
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
  /** Padrão: "Atendimentos do mês". */
  title?: string
  /** Prontuário nas datas: sessões salvas de cada linha (pelo id) e o que fazer ao clicar numa data. */
  records?: {
    sessionsOf: (rowId: string) => FormSession[]
    onOpen: (row: FormRow, date: string) => void
    /** O supervisor não vê rascunho: a legenda não mostra esse estado. */
    showDraft: boolean
    /** Rascunho com texto curto demais para enviar (a data fica vermelha). */
    isShortDraft?: (recordId: string) => boolean
  }
}

export function SessionsCard(props: Props) {
  const { reference, rows, serviceUsers, errors, disabled, noSessions, onRowsChange, records, title = 'Atendimentos do mês' } = props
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
        sessions: [],
      },
    ])
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-4 sm:px-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">{title}</h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {!records
              ? 'Um usuário por linha. Cada data marcada é uma sessão.'
              : records.showDraft
                ? 'Um usuário por linha. Cada data é uma sessão com prontuário: clique nela para escrever ou ver.'
                : 'Um paciente (usuário atendido) por linha. Cada data é uma sessão: clique nela para ler o prontuário.'}
          </p>
          {records && !noSessions && rows.length > 0 && (
            <div className="mt-2">
              <SessionLegend withDraft={records.showDraft} />
            </div>
          )}
        </div>
        {!noSessions && (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            <strong className="text-slate-900 tabular-nums dark:text-slate-50">{rows.length}</strong>{' '}
            {rows.length === 1 ? 'usuário' : 'usuários'} ·{' '}
            <strong className="text-slate-900 tabular-nums dark:text-slate-50">{sessionCount}</strong>{' '}
            {sessionCount === 1 ? 'sessão' : 'sessões'}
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
                    sessions={records?.sessionsOf(row.id)}
                    onOpenSession={records ? (date) => records.onOpen(row, date) : undefined}
                    isShortDraft={records?.isShortDraft}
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
