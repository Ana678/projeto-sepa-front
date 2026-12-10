import { Description, Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { createContext, type ReactNode, useCallback, useRef, useState } from 'react'
import { Button } from '../components/ui/Button'
import { IconDelete, IconSend } from '../components/ui/icons'

export interface ConfirmOptions {
  title: string
  message: ReactNode
  confirmLabel?: string
  /** 'delete' (padrão): ação destrutiva, botão vermelho. 'send': envio, botão principal. */
  kind?: 'delete' | 'send'
}

export type Confirm = (options: ConfirmOptions) => Promise<boolean>

export const ConfirmContext = createContext<Confirm | null>(null)

/** Uso: `if (await confirm({ title, message })) remove()` */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null)
  const resolveRef = useRef<(value: boolean) => void>(undefined)
  const cancelRef = useRef<HTMLButtonElement>(null)

  const confirm = useCallback<Confirm>((newOptions) => {
    setOptions(newOptions)
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve
    })
  }, [])

  function close(result: boolean) {
    resolveRef.current?.(result)
    resolveRef.current = undefined
    setOptions(null)
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Dialog open={options !== null} onClose={() => close(false)} initialFocus={cancelRef} className="relative z-50">
        <DialogBackdrop
          transition
          className="fixed inset-0 bg-slate-900/40 transition duration-150 data-closed:opacity-0 dark:bg-black/60"
        />
        <div className="fixed inset-0 flex items-center justify-center p-4">
          <DialogPanel
            transition
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl transition duration-150 data-closed:scale-95 data-closed:opacity-0 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex gap-4">
              {options?.kind === 'send' ? (
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sepa-50 text-sepa-700 dark:bg-sepa-950/60 dark:text-sepa-200">
                  <IconSend size={22} />
                </span>
              ) : (
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400">
                  <IconDelete size={22} />
                </span>
              )}
              <div className="min-w-0">
                <DialogTitle className="text-base font-semibold text-slate-900 dark:text-slate-50">{options?.title}</DialogTitle>
                <Description as="div" className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {options?.message}
                </Description>
              </div>
            </div>
            <div className="mt-6 flex justify-between gap-2">
              <Button ref={cancelRef} variant="secondary" onClick={() => close(false)}>
                Cancelar
              </Button>
              <Button variant={options?.kind === 'send' ? 'primary' : 'delete'} onClick={() => close(true)}>
                {options?.confirmLabel ?? 'Excluir'}
              </Button>
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </ConfirmContext.Provider>
  )
}
