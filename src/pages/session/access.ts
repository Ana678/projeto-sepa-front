import type { Profile } from '@/types'

/** Só controla a navegação: quem decide o que cada perfil vê é a API. */
const ALLOWED_PREFIXES: Record<Profile, string[]> = {
  practitioner: ['/monthly-forms', '/session-records'],
  supervisor: ['/review'],
  registry: ['/registry', '/reports'],
  reception: ['/reception'],
  management: ['/reports'],
}

/** Tela que cada perfil abre ao entrar (o "/" redireciona para ela). */
export const HOME_PATH = {
  practitioner: '/monthly-forms',
  supervisor: '/review',
  registry: '/registry/dashboard',
  reception: '/reception/keys',
  management: '/reports',
} as const satisfies Record<Profile, string>

export function canAccess(profile: Profile, path: string): boolean {
  if (path === '/') return true
  return ALLOWED_PREFIXES[profile].some((prefix) => path === prefix || path.startsWith(`${prefix}/`))
}
