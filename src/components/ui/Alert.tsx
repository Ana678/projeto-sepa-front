import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { IconError, IconInfo, IconSuccess, IconWarning } from './icons'

const tones = {
  info: 'border-sepa-200 bg-sepa-50 text-sepa-900 dark:border-sepa-300/25 dark:bg-sepa-400/15 dark:text-sepa-100',
  warning: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-100',
  error: 'border-red-200 bg-red-50 text-red-900 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-100',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-100',
}

const icons = { info: IconInfo, warning: IconWarning, error: IconError, success: IconSuccess }

interface Props {
  tone?: keyof typeof tones
  title?: string
  children: ReactNode
}

export function Alert({ tone = 'info', title, children }: Props) {
  const ToneIcon = icons[tone]
  return (
    <div className={cn('flex gap-3 rounded-lg border px-4 py-3 text-sm', tones[tone])} role={tone === 'error' ? 'alert' : undefined}>
      <ToneIcon size={20} className="mt-px shrink-0" />
      <div className="min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        <div className={cn(title && 'mt-0.5')}>{children}</div>
      </div>
    </div>
  )
}
