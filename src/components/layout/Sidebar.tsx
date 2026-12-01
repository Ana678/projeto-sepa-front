import { Dialog, DialogBackdrop, DialogPanel } from '@headlessui/react'
import { Link, type LinkProps } from '@tanstack/react-router'
import logo from '../../assets/logo.png'
import { useProfile } from '../../lib/hooks/useProfile'
import { PROFILE_LABELS } from '../../lib/profiles'
import { cn, initials } from '../../lib/utils'
import type { Profile } from '../../types'
import {
  Icon,
  IconCalendar,
  IconClearance,
  type IconComponent,
  IconDashboard,
  IconFillForm,
  IconKey,
  IconMonthlyForms,
  IconReports,
  IconReview,
  IconServiceUsers,
  IconSessionRecord,
} from '../ui/icons'

interface MenuItem {
  to: NonNullable<LinkProps['to']>
  label: string
  icon: IconComponent
}

interface MenuGroup {
  title: string
  items: MenuItem[]
}

const HOME_GROUP: MenuGroup = { title: 'Geral', items: [{ to: '/', label: 'Início', icon: IconDashboard }] }

/** Itens do menu por perfil. Toda tela nova entra aqui e em pages/session/access.ts. */
const MENU: Record<Profile, MenuGroup[]> = {
  practitioner: [
    HOME_GROUP,
    {
      title: 'Fichas',
      items: [
        { to: '/monthly-forms', label: 'Minhas fichas', icon: IconMonthlyForms },
        { to: '/monthly-forms/new', label: 'Preencher ficha do mês', icon: IconFillForm },
        { to: '/session-records', label: 'Meus prontuários', icon: IconSessionRecord },
      ],
    },
  ],
  supervisor: [
    HOME_GROUP,
    {
      title: 'Supervisão',
      items: [
        { to: '/review', label: 'Validar fichas', icon: IconReview },
        { to: '/review/session-records', label: 'Prontuários', icon: IconSessionRecord },
      ],
    },
  ],
  registry: [
    HOME_GROUP,
    {
      title: 'Acompanhamento',
      items: [
        { to: '/registry/dashboard', label: 'Painel do mês', icon: IconDashboard },
        { to: '/registry/service-users', label: 'Usuários e casos', icon: IconServiceUsers },
        { to: '/registry/group-activities', label: 'Atividades coletivas', icon: IconCalendar },
      ],
    },
    { title: 'Documentos', items: [{ to: '/registry/clearance', label: 'Nada Consta', icon: IconClearance }] },
    { title: 'Análise', items: [{ to: '/reports', label: 'Relatórios', icon: IconReports }] },
  ],
  reception: [HOME_GROUP, { title: 'Recepção', items: [{ to: '/reception/keys', label: 'Liberação de chaves', icon: IconKey }] }],
  management: [HOME_GROUP, { title: 'Análise', items: [{ to: '/reports', label: 'Relatórios', icon: IconReports }] }],
}

interface Props {
  open: boolean
  onClose: () => void
}

export function Sidebar({ open, onClose }: Props) {
  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-sepa-600 text-white lg:flex dark:border-r dark:border-white/5 dark:bg-sepa-900">
        <MenuContent />
      </aside>

      <Dialog open={open} onClose={onClose} className="relative z-50 lg:hidden">
        <DialogBackdrop transition className="fixed inset-0 bg-slate-900/50 transition duration-200 data-closed:opacity-0" />
        <DialogPanel
          transition
          className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-sepa-600 text-white shadow-xl transition duration-200 ease-out data-closed:-translate-x-full dark:bg-sepa-900"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar menu"
            className="absolute top-3.5 right-3 flex size-9 items-center justify-center rounded-lg text-sepa-100 hover:bg-white/10 hover:text-white"
          >
            <Icon name="close" size={22} />
          </button>
          <MenuContent onNavigate={onClose} />
        </DialogPanel>
      </Dialog>
    </>
  )
}

function MenuContent({ onNavigate }: { onNavigate?: () => void }) {
  const { profile, person } = useProfile()

  return (
    <>
      <div className="flex h-16 shrink-0 items-center border-b border-white/10 px-6">
        <img src={logo} alt="SEPA — Serviço de Psicologia Aplicada" className="w-24" />
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-6" aria-label="Navegação principal">
        {MENU[profile].map((group) => (
          <div key={group.title}>
            <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.12em] text-sepa-200/80 uppercase">{group.title}</p>
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    activeOptions={{ exact: true, includeSearch: false }}
                    onClick={onNavigate}
                    className="relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors lg:py-2"
                    activeProps={{ className: 'bg-white/15 font-semibold text-white' }}
                    inactiveProps={{ className: 'font-medium text-sepa-100 hover:bg-white/8 hover:text-white' }}
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          aria-hidden
                          className={cn(
                            'absolute top-1.5 bottom-1.5 -left-3 w-1 rounded-r-full bg-white transition-opacity',
                            isActive ? 'opacity-100' : 'opacity-0',
                          )}
                        />
                        <item.icon size={20} fill={isActive} className={isActive ? 'text-white' : 'text-sepa-200'} />
                        <span className="flex-1 truncate">{item.label}</span>
                      </>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-semibold text-white ring-1 ring-white/20">
            {initials(person.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{person.name}</p>
            <p className="truncate text-xs text-sepa-200">{PROFILE_LABELS[profile]}</p>
          </div>
        </div>
        <p className="mt-2 px-3 text-[11px] text-sepa-200/70">Fichas e Relatórios</p>
      </div>
    </>
  )
}
