import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react'
import { IconAdd } from '@/components/ui/icons'
import { cn, localToday, monthBounds, monthName } from '@/lib/utils'

interface Props {
  reference: string
  selected: string[]
  onAdd: (date: string) => void
  onRemove: (date: string) => void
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

export function SessionCalendar({ reference, selected, onAdd, onRemove }: Props) {
  const { first, last } = monthBounds(reference)
  const [year, month] = reference.split('-').map(Number)
  const daysInMonth = Number(last.slice(8, 10))
  const firstWeekday = new Date(year, month - 1, 1).getDay()
  const today = localToday()
  const marked = new Set(selected)
  const inMonthCount = selected.filter((date) => date >= first && date <= last).length

  return (
    <Popover className="relative">
      <PopoverButton className="inline-flex items-center gap-1 rounded-md border border-dashed border-slate-300 px-2 py-1 text-xs font-medium text-slate-500 hover:border-sepa-400 hover:text-sepa-700 focus:outline-none data-focus:ring-2 data-focus:ring-sepa-200 data-open:border-sepa-500 data-open:text-sepa-700 dark:border-slate-600 dark:text-slate-400 dark:hover:text-sepa-200 dark:data-focus:ring-sepa-800 dark:data-open:text-sepa-200">
        <IconAdd size={14} /> data
      </PopoverButton>

      <PopoverPanel
        anchor={{ to: 'bottom start', gap: 8, padding: 12 }}
        transition
        className="z-50 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-lg ring-1 ring-black/5 transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 dark:border-slate-700 dark:bg-slate-900 dark:ring-white/5"
      >
        {({ close }) => (
          <>
            <div className="mb-3 flex items-baseline justify-between">
              <p className="text-sm font-semibold text-slate-900 capitalize dark:text-slate-50">
                {monthName(reference)} {year}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{inMonthCount === 1 ? '1 sessão' : `${inMonthCount} sessões`}</p>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS.map((weekday) => (
                <span key={weekday.id} className="pb-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                  {weekday.label}
                </span>
              ))}
              {Array.from({ length: daysInMonth }, (_, index) => {
                const day = index + 1
                const date = `${reference}-${String(day).padStart(2, '0')}`
                const isMarked = marked.has(date)
                const isFuture = date > today
                return (
                  <button
                    key={date}
                    type="button"
                    disabled={isFuture}
                    aria-pressed={isMarked}
                    aria-label={`${day} de ${monthName(reference)}${isMarked ? ', sessão registrada' : ''}`}
                    onClick={() => (isMarked ? onRemove(date) : onAdd(date))}
                    // o dia 1 começa na coluna do seu dia da semana
                    style={index === 0 ? { gridColumnStart: firstWeekday + 1 } : undefined}
                    className={cn(
                      'flex size-8 items-center justify-center rounded-lg text-sm tabular-nums transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sepa-400',
                      isMarked
                        ? 'bg-sepa-600 font-semibold text-white hover:bg-sepa-700 dark:bg-sepa-400 dark:text-sepa-950 dark:hover:bg-sepa-300'
                        : isFuture
                          ? 'cursor-not-allowed text-slate-300 dark:text-slate-600'
                          : 'text-slate-700 hover:bg-sepa-50 hover:text-sepa-800 dark:text-slate-200 dark:hover:bg-sepa-900/60 dark:hover:text-white',
                      date === today && !isMarked && 'ring-1 ring-sepa-300 ring-inset dark:ring-sepa-600',
                    )}
                  >
                    {day}
                  </button>
                )
              })}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">Clique nos dias das sessões</p>
              <button
                type="button"
                onClick={() => close()}
                className="rounded-md bg-sepa-600 px-3 py-1 text-xs font-medium text-white hover:bg-sepa-700 dark:bg-sepa-500 dark:hover:bg-sepa-400"
              >
                Pronto
              </button>
            </div>
          </>
        )}
      </PopoverPanel>
    </Popover>
  )
}
