import type { MaterialSymbol } from 'material-symbols'
import type { ReactNode } from 'react'
import { Card } from '@/components/ui/Card'
import { Icon, IconSuccess } from '@/components/ui/icons'
import { cn } from '@/lib/utils'

export type TodoTone = 'warning' | 'error' | 'info' | 'neutral'

export interface Todo {
  key: string
  icon: MaterialSymbol
  tone: TodoTone
  title: ReactNode
  detail?: ReactNode
  /** Link ou botão que leva à tela onde a pendência se resolve. */
  action: ReactNode
}

const TONES: Record<TodoTone, string> = {
  warning: 'bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300',
  error: 'bg-red-50 text-red-700 dark:bg-red-400/10 dark:text-red-300',
  info: 'bg-sepa-50 text-sepa-700 dark:bg-sepa-400/15 dark:text-sepa-200',
  neutral: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
}

export const todoActionClass =
  'inline-flex shrink-0 items-center rounded-lg border border-sepa-200 px-3 py-1.5 text-sm font-medium text-sepa-700 hover:bg-sepa-50 dark:border-sepa-700 dark:text-sepa-200 dark:hover:bg-sepa-900/50'

interface Props {
  todos: Todo[]
  doneMessage: string
  title?: string
  description?: string
}

/** O que a pessoa precisa fazer agora, na ordem de urgência. */
export function TodoList({
  todos,
  doneMessage,
  title = 'O que fazer agora',
  description = 'Na ordem: o que tem prazo ou voltou para você vem primeiro.',
}: Props) {
  return (
    <Card title={title} description={todos.length > 0 ? description : undefined}>
      {todos.length === 0 ? (
        <p className="flex items-center gap-2 py-2 text-sm text-emerald-700 dark:text-emerald-300">
          <IconSuccess size={20} /> {doneMessage}
        </p>
      ) : (
        <ul className="-my-2 divide-y divide-slate-100 dark:divide-slate-800">
          {todos.map((todo) => (
            <li key={todo.key} className="flex flex-wrap items-center gap-3 py-3 sm:flex-nowrap">
              <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg', TONES[todo.tone])}>
                <Icon name={todo.icon} size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-50">{todo.title}</p>
                {todo.detail && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{todo.detail}</p>}
              </div>
              {todo.action}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
