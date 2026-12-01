import { useNavigate } from '@tanstack/react-router'
import { useTheme } from '../../lib/hooks/useTheme'
import { Icon, IconDarkMode, IconLightMode } from '../ui/icons'

export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6 lg:static lg:px-12 xl:px-16 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Abrir menu"
          className="-ml-2 flex size-10 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Icon name="menu" size={24} />
        </button>
        <p className="hidden truncate text-sm text-slate-500 md:block dark:text-slate-400">Fichas de Atendimento e Relatórios</p>
      </div>
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => navigate({ to: '/login' })}
          title="Trocar pessoa"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-sepa-700 focus-visible:outline-2 focus-visible:outline-sepa-500 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-sepa-200"
        >
          <Icon name="switch_account" size={18} />
          <span className="hidden sm:inline">Trocar pessoa</span>
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
          title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-sepa-700 focus-visible:outline-2 focus-visible:outline-sepa-500 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-sepa-200"
        >
          {theme === 'dark' ? <IconLightMode size={22} /> : <IconDarkMode size={22} />}
        </button>
      </div>
    </header>
  )
}
