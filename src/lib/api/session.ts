import type { Profile } from '@/types'
import { http } from './http'

/** O back manda o perfil como enum Java (ATUANTE...); o mapeamento fica só aqui. */
type ApiProfile = 'ATUANTE' | 'SUPERVISOR' | 'REGISTRO' | 'RECEPCAO' | 'GESTAO'

const PROFILE_FROM_API: Record<ApiProfile, Profile> = {
  ATUANTE: 'practitioner',
  SUPERVISOR: 'supervisor',
  REGISTRO: 'registry',
  RECEPCAO: 'reception',
  GESTAO: 'management',
}

interface ApiPerson {
  id: string
  nome: string
  perfil: ApiProfile
}

export interface Person {
  id: string
  name: string
  profile: Profile
}

const toPerson = (p: ApiPerson): Person => ({ id: p.id, name: p.nome, profile: PROFILE_FROM_API[p.perfil] })

export async function fetchSelectablePeople(): Promise<Person[]> {
  const { data } = await http.get<ApiPerson[]>('/sessao/pessoas')
  return data.map(toPerson)
}

export async function fetchCurrentPerson(): Promise<Person> {
  const { data } = await http.get<ApiPerson>('/sessao')
  return toPerson(data)
}
