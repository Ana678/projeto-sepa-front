import { http } from './http'
import { type ApiLinkType, type LinkType, toLinkType } from './monthlyForms'

export type ClearanceStatus = 'cleared' | 'exception' | 'awaiting' | 'blocked'
type ApiClearanceStatus = 'LIBERADO' | 'EXCECAO' | 'AGUARDANDO' | 'BLOQUEADO'

const CLEARANCE_STATUS: Record<ApiClearanceStatus, ClearanceStatus> = {
  LIBERADO: 'cleared',
  EXCECAO: 'exception',
  AGUARDANDO: 'awaiting',
  BLOQUEADO: 'blocked',
}

interface ApiClearanceLink {
  vinculoId: string
  tipo: ApiLinkType
  projeto: string | null
  situacao: ApiClearanceStatus
}

/** Para a recepção, o back não manda retiradas nem declarações: só nome, vínculo e situação. */
interface ApiClearance {
  pessoaId: string
  nome: string
  situacao: ApiClearanceStatus
  orientacao: string
  vinculos: ApiClearanceLink[]
}

export interface ClearanceLink {
  id: string
  type: LinkType
  project: string | null
}

export interface Clearance {
  personId: string
  name: string
  status: ClearanceStatus
  guidance: string
  links: ClearanceLink[]
}

const toClearance = (item: ApiClearance): Clearance => ({
  personId: item.pessoaId,
  name: item.nome,
  status: CLEARANCE_STATUS[item.situacao],
  guidance: item.orientacao,
  links: item.vinculos.map((link) => ({ id: link.vinculoId, type: toLinkType(link.tipo), project: link.projeto })),
})

/** Pessoas com vínculo ativo e a situação de cada uma na janela atual. */
export async function fetchClearances(): Promise<Clearance[]> {
  const { data } = await http.get<ApiClearance[]>('/liberacao')
  return data.map(toClearance)
}

/** Registra a entrega da chave; o horário é o do servidor. */
export async function registerKeyPickup(personId: string): Promise<void> {
  await http.post('/liberacao/retiradas-chave', { pessoaId: personId })
}

/** Liberado ou com exceção do supervisor: pode entregar a chave. */
export const canTakeKey = (status: ClearanceStatus) => status === 'cleared' || status === 'exception'
