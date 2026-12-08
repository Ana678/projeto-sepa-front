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

export type LimitStatus = 'noSessions' | 'withinLimit' | 'nearOneYear' | 'overOneYear' | 'extended' | 'overTwoYears' | 'closed'
export type UfrnLink = 'external' | 'student' | 'staff' | 'contractor' | 'unidentified'
export type Outcome =
  | 'inService'
  | 'droppedOut'
  | 'lostSpotForAbsences'
  | 'discharged'
  | 'referredInternally'
  | 'referredExternally'
  | 'waitingList'
  | 'suspended'
  | 'continuesNextYear'

type ApiLimitStatus =
  | 'SEM_ATENDIMENTO'
  | 'NO_PRAZO'
  | 'PERTO_DE_1_ANO'
  | 'PASSOU_DE_1_ANO'
  | 'EM_PRORROGACAO'
  | 'PASSOU_DE_2_ANOS'
  | 'ENCERRADO'
type ApiUfrnLink = 'EXTERNO' | 'ALUNO' | 'SERVIDOR' | 'TERCEIRIZADO' | 'NAO_IDENTIFICADO'
type ApiOutcome =
  | 'EM_ATENDIMENTO'
  | 'DESISTENCIA'
  | 'PERDA_DE_VAGA_POR_FALTAS'
  | 'ENCERRADO_ALTA'
  | 'ENCAMINHADO_INTERNO'
  | 'ENCAMINHADO_EXTERNO'
  | 'LISTA_DE_ESPERA'
  | 'SUSPENSO'
  | 'SEGUE_NO_PROXIMO_ANO'

const LIMIT_STATUS: Record<ApiLimitStatus, LimitStatus> = {
  SEM_ATENDIMENTO: 'noSessions',
  NO_PRAZO: 'withinLimit',
  PERTO_DE_1_ANO: 'nearOneYear',
  PASSOU_DE_1_ANO: 'overOneYear',
  EM_PRORROGACAO: 'extended',
  PASSOU_DE_2_ANOS: 'overTwoYears',
  ENCERRADO: 'closed',
}

const UFRN_LINK: Record<ApiUfrnLink, UfrnLink> = {
  EXTERNO: 'external',
  ALUNO: 'student',
  SERVIDOR: 'staff',
  TERCEIRIZADO: 'contractor',
  NAO_IDENTIFICADO: 'unidentified',
}

const OUTCOME: Record<ApiOutcome, Outcome> = {
  EM_ATENDIMENTO: 'inService',
  DESISTENCIA: 'droppedOut',
  PERDA_DE_VAGA_POR_FALTAS: 'lostSpotForAbsences',
  ENCERRADO_ALTA: 'discharged',
  ENCAMINHADO_INTERNO: 'referredInternally',
  ENCAMINHADO_EXTERNO: 'referredExternally',
  LISTA_DE_ESPERA: 'waitingList',
  SUSPENSO: 'suspended',
  SEGUE_NO_PROXIMO_ANO: 'continuesNextYear',
}

export interface CaseExtension {
  authorizedBy: string
  authorizedOn: string
  reason: string
  registeredBy: string
  registeredAt: string
}

export interface ServiceUserCase {
  id: string
  name: string
  ufrnLink: UfrnLink
  course: string | null
  modalities: Modality[]
  firstSession: string | null
  monthsInService: number | null
  limit: LimitStatus
  /** Quando vence o prazo atual: 1 ano após a primeira sessão, ou 2 com prorrogação. */
  limitDate: string | null
  outcome: Outcome | null
  secondOutcome: Outcome | null
  extension: CaseExtension | null
}

export interface ExtensionInput {
  authorizedBy: string
  authorizedOn: string
  reason: string
}

interface ApiServiceUserCase extends Omit<ServiceUserCase, 'ufrnLink' | 'modalities' | 'limit' | 'outcome' | 'secondOutcome'> {
  ufrnLink: ApiUfrnLink
  modalities: string[]
  limit: ApiLimitStatus
  outcome: ApiOutcome | null
  secondOutcome: ApiOutcome | null
}

const API_OUTCOME = Object.fromEntries(Object.entries(OUTCOME).map(([api, outcome]) => [outcome, api])) as Record<Outcome, ApiOutcome>

/** Uma mudança de situação do caso, com a data e a observação de quem registrou. */
export interface StatusChange {
  id: string
  outcome: Outcome
  secondOutcome: Outcome | null
  date: string
  note: string
  registeredBy: string
  registeredAt: string
}

export interface StatusChangeInput {
  outcome: Outcome
  secondOutcome: Outcome | null
  date: string
  note: string
}

type ApiStatusChange = Omit<StatusChange, 'outcome' | 'secondOutcome'> & { outcome: ApiOutcome; secondOutcome: ApiOutcome | null }

const toCase = (item: ApiServiceUserCase): ServiceUserCase => ({
  ...item,
  ufrnLink: UFRN_LINK[item.ufrnLink],
  modalities: item.modalities.map(toModality),
  limit: LIMIT_STATUS[item.limit],
  outcome: item.outcome && OUTCOME[item.outcome],
  secondOutcome: item.secondOutcome && OUTCOME[item.secondOutcome],
})

export async function fetchServiceUserCases(): Promise<ServiceUserCase[]> {
  const { data } = await http.get<ApiServiceUserCase[]>('/service-users/cases')
  return data.map(toCase)
}

export async function extendService(id: string, input: ExtensionInput): Promise<ServiceUserCase> {
  const { data } = await http.post<ApiServiceUserCase>(`/service-users/${id}/extension`, input)
  return toCase(data)
}

export async function fetchStatusHistory(id: string): Promise<StatusChange[]> {
  const { data } = await http.get<ApiStatusChange[]>(`/service-users/${id}/status-changes`)
  return data.map((change) => ({
    ...change,
    outcome: OUTCOME[change.outcome],
    secondOutcome: change.secondOutcome && OUTCOME[change.secondOutcome],
  }))
}

export async function changeStatus(id: string, input: StatusChangeInput): Promise<ServiceUserCase> {
  const { data } = await http.post<ApiServiceUserCase>(`/service-users/${id}/status-changes`, {
    ...input,
    outcome: API_OUTCOME[input.outcome],
    secondOutcome: input.secondOutcome && API_OUTCOME[input.secondOutcome],
  })
  return toCase(data)
}
