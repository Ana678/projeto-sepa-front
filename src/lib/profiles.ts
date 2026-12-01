import type { Profile } from '@/types'

export const PROFILES: Profile[] = ['practitioner', 'supervisor', 'registry', 'reception', 'management']

export const PROFILE_LABELS: Record<Profile, string> = {
  practitioner: 'Estagiário / Extensionista / Técnico',
  supervisor: 'Supervisor de campo',
  registry: 'Setor de Registro',
  reception: 'Recepção',
  management: 'Gestão (Direção)',
}
