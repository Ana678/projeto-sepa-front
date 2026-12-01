import { useNavigate } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import logo from '@/assets/logo.png'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/icons'
import type { Person } from '@/lib/api/session'
import { useSelectablePeople } from '@/lib/hooks/useSession'
import { PROFILE_LABELS, PROFILES } from '@/lib/profiles'
import { cn, initials, normalizeText } from '@/lib/utils'
import type { Profile } from '@/types'
import { endSession } from './endSession'
import { readPersonId, savePersonId } from './storage'

const FILTER_LABELS: Record<Profile, string> = {
  practitioner: 'Atuantes',
  supervisor: 'Supervisores',
  registry: 'Registro',
  reception: 'Recepção',
  management: 'Gestão',
}

const AVATAR_COLORS: Record<Profile, string> = {
  practitioner: 'bg-sepa-100 text-sepa-700 dark:bg-sepa-800 dark:text-sepa-100',
  supervisor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200',
  registry: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200',
  reception: 'bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-200',
  management: 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200',
}

export function SelectPersonPage() {
  const navigate = useNavigate()
  const { data: people, isPending, isError, error, refetch } = useSelectablePeople()
  const [search, setSearch] = useState('')
  const [profileFilter, setProfileFilter] = useState<Profile | null>(null)

  const lastPersonId = readPersonId()
  const lastPerson = people?.find((person) => person.id === lastPersonId)

  const profilesInList = PROFILES.filter((profile) => people?.some((person) => person.profile === profile))
  const visiblePeople = useMemo(() => {
    const term = normalizeText(search.trim())
    return (people ?? [])
      .filter((person) => !profileFilter || person.profile === profileFilter)
      .filter((person) => !term || normalizeText(person.name).includes(term))
      .sort((a, b) => PROFILES.indexOf(a.profile) - PROFILES.indexOf(b.profile) || a.name.localeCompare(b.name, 'pt-BR'))
  }, [people, search, profileFilter])

  function selectPerson(person: Person) {
    endSession()
    savePersonId(person.id)
    navigate({ to: '/' })
  }

  return (
    <div className="flex min-h-dvh flex-col bg-white lg:flex-row dark:bg-slate-950">
      <aside className="relative overflow-hidden bg-sepa-600 px-6 py-8 text-white sm:px-10 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[42%] lg:flex-col lg:justify-between lg:px-14 lg:py-12 dark:bg-sepa-900">
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-white/5" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-white/5" />

        <img src={logo} alt="SEPA — Serviço de Psicologia Aplicada" className="relative w-28 lg:w-36" />

        <div className="relative mt-6 max-w-md lg:mt-0">
          <h2 className="text-2xl leading-tight font-semibold sm:text-3xl lg:text-4xl">Fichas de Atendimento e Relatórios</h2>
          <p className="mt-3 text-sm text-sepa-100 sm:text-base">
            Fichas mensais, prontuários por sessão e relatórios do Serviço de Psicologia Aplicada da UFRN.
          </p>
        </div>

        <p className="relative mt-6 hidden text-xs text-sepa-200 lg:block">Setor de Registro e Acompanhamento · SEPA / UFRN</p>
      </aside>

      <main className="flex flex-1 justify-center px-4 py-8 sm:px-8 lg:items-center lg:py-12">
        <div className="w-full max-w-2xl">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50">Entrar</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Escolha seu nome. O que você vê no sistema depende do seu perfil.
          </p>

          {lastPerson && (
            <button
              type="button"
              onClick={() => selectPerson(lastPerson)}
              className="group mt-6 flex w-full items-center gap-3 rounded-xl border border-sepa-200 bg-sepa-50 p-3 text-left transition-colors hover:border-sepa-400 hover:bg-sepa-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sepa-500 dark:border-sepa-700 dark:bg-sepa-900/40 dark:hover:bg-sepa-900/70"
            >
              <span
                className={cn(
                  'flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold',
                  AVATAR_COLORS[lastPerson.profile],
                )}
              >
                {initials(lastPerson.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium text-sepa-700 dark:text-sepa-300">Continuar como</span>
                <span className="block truncate font-semibold text-slate-900 dark:text-slate-50">{lastPerson.name}</span>
              </span>
              <Icon
                name="arrow_forward"
                size={22}
                className="text-sepa-600 transition-transform group-hover:translate-x-0.5 dark:text-sepa-300"
              />
            </button>
          )}

          <div className="relative mt-6">
            <Icon name="search" size={20} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar pelo nome"
              aria-label="Buscar pelo nome"
              className="h-11 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sepa-500 focus:ring-2 focus:ring-sepa-200 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 dark:focus:ring-sepa-800"
            />
          </div>

          {profilesInList.length > 1 && (
            <fieldset className="mt-3 flex flex-wrap gap-1.5">
              <legend className="sr-only">Filtrar por perfil</legend>
              {[null, ...profilesInList].map((profile) => {
                const isActive = profileFilter === profile
                return (
                  <button
                    key={profile ?? 'all'}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setProfileFilter(profile)}
                    className={cn(
                      'rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-sepa-500',
                      isActive
                        ? 'bg-sepa-600 text-white dark:bg-sepa-500'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700',
                    )}
                  >
                    {profile ? FILTER_LABELS[profile] : 'Todos'}
                  </button>
                )
              })}
            </fieldset>
          )}

          <div className="mt-4">
            {isPending && (
              <ul className="grid gap-2 sm:grid-cols-2" aria-label="Carregando">
                {[0, 1, 2, 3].map((index) => (
                  <li key={index} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                    <span className="size-10 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
                    <span className="h-4 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                  </li>
                ))}
              </ul>
            )}

            {isError && (
              <div className="space-y-3">
                <Alert tone="error" title="Não foi possível carregar a lista">
                  {error.isNetworkError ? 'A API não respondeu. Confira se o back está rodando.' : error.message}
                </Alert>
                <Button variant="secondary" onClick={() => refetch()}>
                  Tentar de novo
                </Button>
              </div>
            )}

            {people && visiblePeople.length === 0 && (
              <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                Ninguém encontrado com esse nome.
              </p>
            )}

            {visiblePeople.length > 0 && (
              <ul className="grid gap-2 sm:grid-cols-2">
                {visiblePeople.map((person) => (
                  <li key={person.id}>
                    <button
                      type="button"
                      onClick={() => selectPerson(person)}
                      className="group flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left transition-colors hover:border-sepa-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sepa-500 dark:border-slate-800 dark:hover:border-sepa-700 dark:hover:bg-slate-900"
                    >
                      <span
                        className={cn(
                          'flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                          AVATAR_COLORS[person.profile],
                        )}
                      >
                        {initials(person.name)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-slate-900 dark:text-slate-50">{person.name}</span>
                        <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{PROFILE_LABELS[person.profile]}</span>
                      </span>
                      <Icon
                        name="chevron_right"
                        size={20}
                        className="text-slate-300 transition-colors group-hover:text-sepa-600 dark:text-slate-600 dark:group-hover:text-sepa-300"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <p className="mt-6 flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Icon name="info" size={16} className="mt-px" />
            Não há senha: os nomes vêm do cadastro do SEPA. Para trocar de pessoa depois, use “Trocar pessoa” no topo.
          </p>
        </div>
      </main>
    </div>
  )
}
