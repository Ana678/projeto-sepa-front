import { http } from './http'
import { type Modality, toModality } from './monthlyForms'

export interface ServiceUserOption {
  id: string
  name: string
  modalities: Modality[]
}

export async function fetchServiceUsers(): Promise<ServiceUserOption[]> {
  const { data } = await http.get<{ id: string; name: string; modalities: string[] }[]>('/service-users')
  return data.map((user) => ({ ...user, modalities: user.modalities.map(toModality) }))
}
