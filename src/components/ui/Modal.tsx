import { Description, Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { Button } from './Button'
import { Icon } from './icons'

interface Props {
  open: boolean
  onClose: () => void
  title: string
  description?: ReactNode
  children: ReactNode
  actions?: ReactNode
  /** 'xl': quase tela cheia, para documentos longos; o conteúdo controla a própria rolagem. */
  size?: 'md' | 'lg' | 'xl'
  /** Mostra o botão Cancelar (fecha a modal), sempre no canto esquerdo do rodapé. */
  cancel?: { disabled?: boolean }
}

export function Modal({ open, onClose, title, description, children, actions, size = 'md', cancel }: Props) {
  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <DialogBackdrop transition className="fixed inset-0 bg-slate-900/40 transition duration-150 data-closed:opacity-0 dark:bg-black/60" />
      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4">
        <DialogPanel
          transition
          className={cn(
            'w-full rounded-2xl border border-slate-200 bg-white shadow-xl transition duration-150 data-closed:scale-95 data-closed:opacity-0 dark:border-slate-800 dark:bg-slate-900',
            size === 'xl' ? 'flex h-[92vh] max-w-6xl flex-col' : size === 'lg' ? 'max-w-2xl' : 'max-w-lg',
          )}
        >
          <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-4 py-4 sm:px-6 dark:border-slate-800">
            <div>
              <DialogTitle className="text-lg font-semibold text-slate-900 dark:text-slate-50">{title}</DialogTitle>
              {description && <Description className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{description}</Description>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="-mr-2 flex size-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <Icon name="close" size={20} />
            </button>
          </header>
          <div className={size === 'xl' ? 'min-h-0 flex-1' : 'px-4 py-5 sm:px-6'}>{children}</div>
          {(actions || cancel) && (
            <footer className="flex flex-wrap justify-end gap-2 border-t border-slate-100 px-4 py-4 sm:px-6 dark:border-slate-800">
              {cancel && (
                <Button variant="secondary" onClick={onClose} disabled={cancel.disabled} className="mr-auto">
                  Cancelar
                </Button>
              )}
              {actions}
            </footer>
          )}
        </DialogPanel>
      </div>
    </Dialog>
  )
}
