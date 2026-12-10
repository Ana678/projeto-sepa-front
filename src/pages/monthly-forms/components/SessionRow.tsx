import { useState } from 'react'
import { Input } from '@/components/ui/Field'
import { Icon, IconDelete, IconError } from '@/components/ui/icons'
import { SelectMenu } from '@/components/ui/SelectMenu'
import type { FormRow, FormSession } from '@/lib/api/monthlyForms'
import { useConfirm } from '@/lib/hooks/useConfirm'
import { ROW_STATUS_OPTIONS } from '@/lib/monthlyFormLabels'
import { SESSION_STYLES } from '@/lib/sessionRecordLabels'
import { cn, formatDayMonth, initials, monthBounds } from '@/lib/utils'
import { SessionCalendar } from './SessionCalendar'

interface Props {
  row: FormRow
  reference: string
  errors: string[]
  disabled: boolean
  onChange: (row: FormRow) => void
  onRemove: () => void
  /** Sessões salvas desta linha, com a situação do prontuário. Sem isso as datas não mostram prontuário. */
  sessions?: FormSession[]
  /** Clique numa data: abre o prontuário da sessão. */
  onOpenSession?: (date: string) => void
  /** Rascunho (pelo id do prontuário) com texto curto demais para enviar: a data fica vermelha. */
  isShortDraft?: (recordId: string) => boolean
}

/** Prontuário já enviado ao supervisor: a data (e o usuário) não pode mais sair da ficha. */
const isSent = (session?: FormSession) => !!session?.recordStatus && session.recordStatus !== 'draft'

export function SessionRow({ row, reference, errors, disabled, onChange, onRemove, sessions, onOpenSession, isShortDraft }: Props) {
  const [isEditingNote, setIsEditingNote] = useState(false)
  const confirm = useConfirm()
  const { first, last } = monthBounds(reference)
  const hasErrors = errors.length > 0
  const sessionOf = (date: string) => sessions?.find((session) => session.date === date)
  const sentDates = row.dates.filter((date) => isSent(sessionOf(date)))
  const draftCount = row.dates.filter((date) => sessionOf(date)?.recordStatus === 'draft').length

  async function removeDate(date: string) {
    if (isSent(sessionOf(date))) return
    const hasDraft = sessionOf(date)?.recordStatus === 'draft'
    const confirmed = await confirm({
      title: 'Excluir data da sessão?',
      message: (
        <>
          A sessão de <strong>{formatDayMonth(date)}</strong> será retirada do registro de {row.serviceUserName} nesta ficha
          {hasDraft ? ', e o rascunho do prontuário dela será apagado ao salvar' : ''}.
        </>
      ),
      confirmLabel: 'Excluir data',
    })
    if (confirmed) onChange({ ...row, dates: row.dates.filter((existing) => existing !== date) })
  }

  async function removeRow() {
    const count = row.dates.length
    const confirmed = await confirm({
      title: 'Excluir usuário da ficha?',
      message: (
        <>
          <strong>{row.serviceUserName}</strong> sai desta ficha
          {count > 0 ? <>, junto com {count === 1 ? 'a sessão registrada' : `as ${count} sessões registradas`}</> : null}
          {draftCount > 0 ? ' e os rascunhos de prontuário' : ''}. O cadastro do usuário não é apagado.
        </>
      ),
      confirmLabel: 'Excluir usuário',
    })
    if (confirmed) onRemove()
  }

  function addDate(date: string) {
    if (row.dates.includes(date)) return
    onChange({ ...row, dates: [...row.dates, date].sort() })
  }

  return (
    <li className={cn('group px-4 py-4 sm:px-5', hasErrors && 'bg-red-50/50 dark:bg-red-950/20')}>
      <div className="grid grid-cols-[minmax(0,1fr)_3.5rem_2rem] items-center gap-x-3 gap-y-3 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_3.5rem_15.5rem_2rem] md:gap-4">
        <div className="order-1 flex min-w-0 items-center gap-3 md:order-none">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sepa-50 text-xs font-semibold text-sepa-700 dark:bg-sepa-900/60 dark:text-sepa-200">
            {initials(row.serviceUserName)}
          </span>
          <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-50">{row.serviceUserName}</p>
        </div>

        <div className="order-4 col-span-full flex flex-wrap items-center gap-1.5 md:order-none md:col-span-1">
          {row.dates.map((date) => {
            const isOutside = date < first || date > last
            const session = sessionOf(date)
            const style = SESSION_STYLES[session?.recordStatus ?? 'none']
            const sent = isSent(session)
            const short = session?.recordStatus === 'draft' && !!session.recordId && !!isShortDraft?.(session.recordId)
            // Data ainda não salva também aparece como "sem prontuário": só o clique pede para salvar antes.
            const label = short ? 'rascunho curto demais para enviar' : session ? style.label : `${style.label} (data ainda não salva)`
            return (
              <span
                key={date}
                className={cn(
                  'inline-flex items-center gap-1 rounded-md py-1 pr-1 pl-2 text-xs font-medium tabular-nums',
                  isOutside || short
                    ? 'bg-red-100 text-red-800 ring-1 ring-red-300 ring-inset dark:bg-red-400/10 dark:text-red-300 dark:ring-red-400/30'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
                )}
              >
                {onOpenSession ? (
                  <button
                    type="button"
                    onClick={() => onOpenSession(date)}
                    title={`${formatDayMonth(date)}: ${label}. Clique para abrir o prontuário.`}
                    aria-label={`${formatDayMonth(date)}, ${label}. Abrir prontuário`}
                    className="inline-flex items-center gap-1 rounded hover:underline"
                  >
                    {!isOutside && <Icon name={style.icon} size={14} className={short ? 'text-red-600 dark:text-red-400' : style.color} />}
                    {formatDayMonth(date)}
                  </button>
                ) : (
                  formatDayMonth(date)
                )}
                {!disabled && !sent && (
                  <button
                    type="button"
                    aria-label={`Remover ${formatDayMonth(date)}`}
                    onClick={() => removeDate(date)}
                    className="flex size-4 items-center justify-center rounded opacity-50 hover:bg-black/10 hover:opacity-100"
                  >
                    <Icon name="close" size={14} />
                  </button>
                )}
              </span>
            )
          })}
          {!disabled && <SessionCalendar reference={reference} selected={row.dates} onAdd={addDate} onRemove={removeDate} />}
        </div>

        <div className="order-2 text-center md:order-none" title="Calculado a partir das datas">
          <p className="text-lg leading-none font-semibold text-slate-900 tabular-nums dark:text-slate-50">{row.dates.length}</p>
          <p className="mt-0.5 text-[10px] tracking-wide text-slate-400 uppercase dark:text-slate-500">sessões</p>
        </div>

        <SelectMenu
          ariaLabel="Situação no mês"
          size="sm"
          className="order-5 col-span-full md:order-none md:col-span-1"
          value={row.status}
          disabled={disabled}
          onChange={(status) => onChange({ ...row, status })}
          options={ROW_STATUS_OPTIONS}
          searchable={false}
        />

        {disabled || sentDates.length > 0 ? (
          <span
            className="order-3 md:order-none"
            title={sentDates.length > 0 ? 'Tem prontuário enviado ao supervisor: não dá para retirar da ficha.' : undefined}
          />
        ) : (
          <button
            type="button"
            onClick={removeRow}
            aria-label="Remover usuário da ficha"
            className="order-3 flex size-8 items-center justify-center rounded-lg text-slate-400 transition group-hover:opacity-100 hover:bg-red-50 hover:text-red-700 focus:opacity-100 md:order-none md:opacity-0 dark:hover:bg-red-950/40 dark:hover:text-red-400"
          >
            <IconDelete size={18} />
          </button>
        )}
      </div>

      <div className="mt-2 space-y-1 md:ml-12">
        {isEditingNote || row.note ? (
          <Input
            placeholder={row.status === 'referred' ? 'Para onde foi encaminhado?' : 'Observação (opcional)'}
            value={row.note}
            disabled={disabled}
            onChange={(event) => onChange({ ...row, note: event.target.value })}
            onBlur={() => setIsEditingNote(false)}
            className="max-w-xl border-transparent! bg-transparent! px-0! py-0.5! text-xs! text-slate-600! focus:ring-0! dark:text-slate-300!"
          />
        ) : (
          !disabled && (
            <button
              type="button"
              onClick={() => setIsEditingNote(true)}
              className="text-xs text-slate-400 hover:text-sepa-700 dark:text-slate-500 dark:hover:text-sepa-200"
            >
              + observação
            </button>
          )
        )}
        {errors.map((error) => (
          <p key={error} className="flex items-center gap-1.5 text-xs font-medium text-red-700 dark:text-red-300">
            <IconError size={16} /> {error}
          </p>
        ))}
      </div>
    </li>
  )
}
