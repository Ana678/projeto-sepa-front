import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useTheme } from '../../lib/hooks/useTheme'
import { formatDateTimeBR } from '../../lib/utils'
import { useNotifications, useMarkNotificationAsRead } from '../../lib/hooks/useNotifications'
import { Icon, IconDarkMode, IconLightMode } from '../ui/icons'

export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const [openNotifications, setOpenNotifications] = useState(false)

  const { data } = useNotifications()
  const markAsRead = useMarkNotificationAsRead()

  const notifications = data?.notificacoes ?? []
  const unread = data?.naoLidas ?? 0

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

        <p className="hidden truncate text-sm text-slate-500 md:block dark:text-slate-400">
          Fichas de Atendimento e Relatórios
        </p>
      </div>

      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenNotifications((value) => !value)}
            aria-label={`Notificações${unread ? `, ${unread} não lidas` : ''}`}
            aria-expanded={openNotifications}
            className="relative inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-sepa-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-sepa-200"
          >
            <Icon name="notifications" size={22} />

            {unread > 0 && (
              <span className="absolute top-0.5 right-0.5 flex min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold leading-4 text-white">
                {unread > 99 ? '99+' : unread}
              </span>
            )}
          </button>

          {openNotifications && (
            <div className="absolute top-11 right-0 z-50 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
              <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                  Notificações
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {unread} não lidas
                </span>
              </header>

              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 && (
                  <p className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    Você não possui notificações.
                  </p>
                )}

                {notifications.map((notification) => (
                  <article
                    key={notification.id}
                    className={`border-b border-slate-100 px-4 py-3 last:border-0 dark:border-slate-800 ${
                      !notification.lidaEm
                        ? 'bg-sepa-50/70 dark:bg-sepa-900/20'
                        : ''
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 text-sepa-600 dark:text-sepa-300">
                        <Icon name="notifications_active" size={18} />
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-50">
                          {notification.titulo}
                        </p>

                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                          {notification.mensagem}
                        </p>

                        <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                          {formatDateTimeBR(notification.criadaEm)}
                        </p>

                        {!notification.lidaEm && (
                          <button
                            type="button"
                            onClick={() => markAsRead.mutate(notification.id)}
                            disabled={markAsRead.isPending}
                            className="mt-2 text-xs font-semibold text-sepa-700 hover:underline disabled:opacity-50 dark:text-sepa-300"
                          >
                            Marcar como lida
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>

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
