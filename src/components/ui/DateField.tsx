import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react'
import { useState } from 'react'
import { cn, formatDateBR, localToday } from '../../lib/utils'
import { Icon, IconCalendar } from './icons'

interface Props {
  id?: string
  value: string
  onChange: (iso: string) => void
  min?: string
  max?: string
  disabled?: boolean
}

const WEEKDAYS = [
  { id: 'sun', label: 'D' },
  { id: 'mon', label: 'S' },
  { id: 'tue', label: 'T' },
  { id: 'wed', label: 'Q' },
  { id: 'thu', label: 'Q' },
  { id: 'fri', label: 'S' },
  { id: 'sat', label: 'S' },
]
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const pad2 = (n: number) => String(n).padStart(2, '0')

export function DateField({ id, value, onChange, min, max, disabled }: Props) {
  const [view, setView] = useState(() => {
    const start = value || max || min || localToday()
    return { year: Number(start.slice(0, 4)), month: Number(start.slice(5, 7)) }
  })
  const { year, month } = view
  const daysInMonth = new Date(year, month, 0).getDate()
  const firstWeekday = new Date(year, month - 1, 1).getDay()
  const isoOf = (day: number) => `${year}-${pad2(month)}-${pad2(day)}`
  const nextMonthBlocked = !!max && isoOf(daysInMonth) >= max
  const previousMonthBlocked = !!min && isoOf(1) <= min
  const moveMonth = (delta: number) => {
    const m = month + delta
    setView({ year: year + Math.floor((m - 1) / 12), month: ((m - 1 + 12) % 12) + 1 })
  }

  return (
    <Popover className="relative">
      <PopoverButton
        id={id}
        disabled={disabled}
        className="flex w-full items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-sm text-slate-900 focus:border-sepa-500 focus:ring-2 focus:ring-sepa-200 focus:outline-none disabled:bg-slate-50 disabled:text-slate-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-50 dark:focus:ring-sepa-800 dark:disabled:bg-slate-800"
      >
        <IconCalendar size={18} className="text-slate-400" />
        <span className={cn('flex-1 tabular-nums', !value && 'text-slate-400')}>{value ? formatDateBR(value) : 'Escolha a data'}</span>
      </PopoverButton>
      <PopoverPanel
        anchor={{ to: 'bottom start', gap: 6, padding: 12 }}
        className="z-60 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-700 dark:bg-slate-900"
      >
        {({ close }) => (
          <>
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                aria-label="Mês anterior"
                disabled={previousMonthBlocked}
                onClick={() => moveMonth(-1)}
                className="flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
              >
                <Icon name="chevron_left" size={20} />
              </button>
              <p className="text-sm font-semibold text-slate-900 capitalize dark:text-slate-50">
                {MONTHS[month - 1]} {year}
              </p>
              <button
                type="button"
                aria-label="Próximo mês"
                disabled={nextMonthBlocked}
                onClick={() => moveMonth(1)}
                className="flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
              >
                <Icon name="chevron_right" size={20} />
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS.map((weekday) => (
                <span key={weekday.id} className="pb-1 text-[11px] font-medium text-slate-400">
                  {weekday.label}
                </span>
              ))}
              {Array.from({ length: daysInMonth }, (_, index) => {
                const iso = isoOf(index + 1)
                const isOutOfRange = (!!max && iso > max) || (!!min && iso < min)
                const isSelected = iso === value
                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={isOutOfRange}
                    aria-pressed={isSelected}
                    aria-label={formatDateBR(iso)}
                    // o dia 1 começa na coluna do seu dia da semana
                    style={index === 0 ? { gridColumnStart: firstWeekday + 1 } : undefined}
                    onClick={() => {
                      onChange(iso)
                      close()
                    }}
                    className={cn(
                      'flex size-8 items-center justify-center rounded-lg text-sm tabular-nums',
                      isSelected
                        ? 'bg-sepa-600 font-semibold text-white dark:bg-sepa-400 dark:text-sepa-950'
                        : isOutOfRange
                          ? 'cursor-not-allowed text-slate-300 dark:text-slate-600'
                          : 'text-slate-700 hover:bg-sepa-50 dark:text-slate-200 dark:hover:bg-sepa-900/60',
                    )}
                  >
                    {index + 1}
                  </button>
                )
              })}
            </div>
          </>
        )}
      </PopoverPanel>
    </Popover>
  )
}
