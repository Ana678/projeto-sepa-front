import { cn } from '../../lib/utils'
import { IconCancel, type IconComponent, IconNeutral, IconPending, IconSuccess, IconWarning } from './icons'

export type BadgeTone = 'success' | 'warning' | 'error' | 'neutral' | 'info'

const tones: Record<BadgeTone, string> = {
  success: 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/20',
  warning: 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/20',
  error: 'bg-red-50 text-red-800 ring-red-200 dark:bg-red-400/10 dark:text-red-300 dark:ring-red-400/20',
  neutral: 'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-400/10 dark:text-slate-300 dark:ring-slate-400/20',
  info: 'bg-sepa-50 text-sepa-800 ring-sepa-200 dark:bg-sepa-400/20 dark:text-sepa-200 dark:ring-sepa-300/30',
}

/** Ícone + texto: o status nunca é indicado só pela cor. */
const icons: Record<BadgeTone, IconComponent> = {
  success: IconSuccess,
  warning: IconWarning,
  error: IconCancel,
  neutral: IconNeutral,
  info: IconPending,
}

export function Badge({ tone, children }: { tone: BadgeTone; children: string }) {
  const ToneIcon = icons[tone]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full py-0.5 pr-2.5 pl-2 text-xs font-medium ring-1 ring-inset',
        tones[tone],
      )}
    >
      <ToneIcon size={14} className="shrink-0" />
      {children}
    </span>
  )
}
