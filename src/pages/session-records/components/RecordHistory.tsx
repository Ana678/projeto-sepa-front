import { Icon } from '@/components/ui/icons'
import type { SessionRecordEvent } from '@/lib/api/sessionRecords'
import { SESSION_RECORD_ACTIONS } from '@/lib/sessionRecordLabels'
import { cn, formatDateTimeBR } from '@/lib/utils'

/** Linha do tempo do prontuário: cada envio, devolução e validação, com os comentários. */
export function RecordHistory({ events }: { events: SessionRecordEvent[] }) {
  return (
    <ol className="space-y-3">
      {events.map((event) => {
        const action = SESSION_RECORD_ACTIONS[event.action]
        return (
          <li key={`${event.action}-${event.occurredAt}`} className="flex gap-3">
            <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-full', action.color)}>
              <Icon name={action.icon} size={16} />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-sm text-slate-800 dark:text-slate-100">
                <span className="font-medium">{action.label}</span>
                <span className="text-slate-500 dark:text-slate-400">
                  {' '}
                  · {event.authorName} · {formatDateTimeBR(event.occurredAt)}
                </span>
              </p>
              {event.comment && (
                <p
                  className={cn(
                    'mt-1 rounded-lg px-3 py-2 text-sm',
                    event.action === 'returned'
                      ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200 ring-inset dark:bg-amber-400/10 dark:text-amber-100 dark:ring-amber-400/20'
                      : 'bg-slate-50 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
                  )}
                >
                  “{event.comment}”
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

/** Aviso de sigilo, repetido onde o texto do prontuário aparece. */
export function ConfidentialNotice() {
  return (
    <p className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
      <Icon name="lock" size={14} /> Sigiloso: só quem atendeu e o supervisor leem
    </p>
  )
}
