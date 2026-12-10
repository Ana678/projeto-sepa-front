import { http } from './http'
import { type ApiFormStatus, type ApiLinkType, type LinkType, type MonthlyFormStatus, toFormStatus, toLinkType } from './monthlyForms'

/** Nada Consta: histórico do discente por ano, pendências, emissão em PDF e marcação no SIPAC. */

export type PendencySource = 'form' | 'sigsaude'
type ApiPendencySource = 'FICHA' | 'SIGSAUDE'

const PENDENCY_SOURCE: Record<ApiPendencySource, PendencySource> = { FICHA: 'form', SIGSAUDE: 'sigsaude' }

interface ApiStudentSummary {
  pessoaId: string
  nome: string
  anos: number[]
  totalPendencias: number
}

interface ApiLink {
  vinculoId: string
  tipo: ApiLinkType
  projeto: string | null
  supervisor: string | null
  dataInicio: string
  dataFim: string | null
}

interface ApiPendency {
  id: string | null
  origem: ApiPendencySource
  descricao: string
  referencia: string | null
  situacaoFicha: ApiFormStatus | null
  vinculoId: string
}

interface ApiYear {
  ano: number
  inseridoSipac: boolean
  vinculos: ApiLink[]
  pendencias: ApiPendency[]
}

interface ApiStudentHistory {
  pessoaId: string
  nome: string
  podeEmitir: boolean
  totalPendencias: number
  anos: ApiYear[]
}

export interface StudentSummary {
  id: string
  name: string
  years: number[]
  pendencyCount: number
}

export interface HistoryLink {
  id: string
  type: LinkType
  project: string | null
  supervisorName: string | null
  start: string
  end: string | null
}

export interface Pendency {
  /** Só a pendência registrada (planilha ou SigSaúde) tem id e pode ser dada por resolvida; a de ficha some quando a ficha é validada. */
  id: string | null
  source: PendencySource
  description: string
  /** Mês da ficha (aaaa-mm). */
  reference: string | null
  /** Ficha do sistema: a situação dela (null: não foi enviada). */
  formStatus: MonthlyFormStatus | null
  linkId: string
}

export interface HistoryYear {
  year: number
  insertedInSipac: boolean
  links: HistoryLink[]
  pendencies: Pendency[]
}

export interface StudentHistory {
  id: string
  name: string
  canIssue: boolean
  pendencyCount: number
  /** Do mais recente para o mais antigo. */
  years: HistoryYear[]
}

const toHistory = (data: ApiStudentHistory): StudentHistory => ({
  id: data.pessoaId,
  name: data.nome,
  canIssue: data.podeEmitir,
  pendencyCount: data.totalPendencias,
  years: data.anos.map((year) => ({
    year: year.ano,
    insertedInSipac: year.inseridoSipac,
    links: year.vinculos.map((link) => ({
      id: link.vinculoId,
      type: toLinkType(link.tipo),
      project: link.projeto,
      supervisorName: link.supervisor,
      start: link.dataInicio,
      end: link.dataFim,
    })),
    pendencies: year.pendencias.map((pendency) => ({
      id: pendency.id,
      source: PENDENCY_SOURCE[pendency.origem],
      description: pendency.descricao,
      reference: pendency.referencia,
      formStatus: pendency.situacaoFicha ? toFormStatus(pendency.situacaoFicha) : null,
      linkId: pendency.vinculoId,
    })),
  })),
})

export async function fetchStudents(): Promise<StudentSummary[]> {
  const { data } = await http.get<ApiStudentSummary[]>('/nada-consta')
  return data.map((item) => ({ id: item.pessoaId, name: item.nome, years: item.anos, pendencyCount: item.totalPendencias }))
}

export async function fetchStudentHistory(id: string): Promise<StudentHistory> {
  const { data } = await http.get<ApiStudentHistory>(`/nada-consta/${id}`)
  return toHistory(data)
}

/** O PDF vem do back; o navegador baixa com o nome do discente. */
export async function issueClearanceCertificate(id: string): Promise<Blob> {
  const { data } = await http.post<Blob>(`/nada-consta/${id}/emitir`, undefined, { responseType: 'blob' })
  return data
}

export async function markSipac(id: string, year: number, inserted: boolean): Promise<StudentHistory> {
  const { data } = await http.patch<ApiStudentHistory>(`/nada-consta/${id}/sipac`, { ano: year, inserido: inserted })
  return toHistory(data)
}

export async function resolvePendency(id: string, pendencyId: string): Promise<StudentHistory> {
  const { data } = await http.post<ApiStudentHistory>(`/nada-consta/${id}/pendencias/${pendencyId}/resolver`)
  return toHistory(data)
}
