import { Icon } from '@/components/ui/icons'
import { SESSION_STYLES } from '@/lib/sessionRecordLabels'

export function SessionLegend({ withDraft = true }: { withDraft?: boolean }) {
  const states = (['validated', 'awaitingSupervisor', 'returned', 'draft', 'none'] as const).filter((s) => withDraft || s !== 'draft')
  return (
    <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
      {states.map((state) => (
        <span key={state} className="inline-flex items-center gap-1">
          <Icon name={SESSION_STYLES[state].icon} size={14} className={SESSION_STYLES[state].color} />
          {SESSION_STYLES[state].label.replace('prontuário ', '').replace(/^./, (c) => c.toUpperCase())}
        </span>
      ))}
    </p>
  )
}
