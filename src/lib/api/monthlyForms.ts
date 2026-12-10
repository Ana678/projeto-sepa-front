import { http } from './http'
import { type ApiSessionRecordStatus, type SessionRecordStatus, toSessionRecordStatus } from './sessionRecords'

/* O back manda os enums Java; o mapeamento para os valores do front fica só neste arquivo. */

export type MonthlyFormStatus = 'draft' | 'awaitingSupervisor' | 'validated' | 'returned' | 'late'
export type Modality =
  | 'psychologicalDuty'
  | 'psychotherapy'
  | 'neuropsychology'
  | 'psychologicalCare'
  | 'psychopedagogy'
  | 'group'
  | 'other'
export type RowStatus = 'ongoing' | 'startedThisMonth' | 'droppedOut' | 'lostSpotForAbsences' | 'discharged' | 'referred'
export type LinkType = 'fourthYear' | 'fifthYear' | 'extension' | 'graduate' | 'technician'

export type ApiFormStatus = 'RASCUNHO' | 'AGUARDANDO_SUPERVISOR' | 'VALIDADA' | 'DEVOLVIDA' | 'ATRASADA'
type ApiModality = 'PLANTAO_PSICOLOGICO' | 'PSICOTERAPIA' | 'NEUROPSICOLOGIA' | 'ATENCAO_PSICOLOGICA' | 'PSICOPEDAGOGIA' | 'GRUPO' | 'OUTRA'
type ApiRowStatus =
  | 'SEGUE_EM_ATENDIMENTO'
  | 'INICIOU_NESTE_MES'
  | 'DESISTIU'
  | 'PERDEU_VAGA_POR_FALTAS'
  | 'ALTA_ENCERRAMENTO'
  | 'ENCAMINHADO'
export type ApiLinkType = 'QUARTO_ANO' | 'QUINTO_ANO' | 'EXTENSAO' | 'POS_GRADUACAO' | 'TECNICO'

const FORM_STATUS: Record<ApiFormStatus, MonthlyFormStatus> = {
  RASCUNHO: 'draft',
  AGUARDANDO_SUPERVISOR: 'awaitingSupervisor',
  VALIDADA: 'validated',
  DEVOLVIDA: 'returned',
  ATRASADA: 'late',
}

const MODALITY: Record<ApiModality, Modality> = {
  PLANTAO_PSICOLOGICO: 'psychologicalDuty',
  PSICOTERAPIA: 'psychotherapy',
  NEUROPSICOLOGIA: 'neuropsychology',
  ATENCAO_PSICOLOGICA: 'psychologicalCare',
  PSICOPEDAGOGIA: 'psychopedagogy',
  GRUPO: 'group',
  OUTRA: 'other',
}

const ROW_STATUS: Record<ApiRowStatus, RowStatus> = {
  SEGUE_EM_ATENDIMENTO: 'ongoing',
  INICIOU_NESTE_MES: 'startedThisMonth',
  DESISTIU: 'droppedOut',
  PERDEU_VAGA_POR_FALTAS: 'lostSpotForAbsences',
  ALTA_ENCERRAMENTO: 'discharged',
  ENCAMINHADO: 'referred',
}

const LINK_TYPE: Record<ApiLinkType, LinkType> = {
  QUARTO_ANO: 'fourthYear',
  QUINTO_ANO: 'fifthYear',
  EXTENSAO: 'extension',
  POS_GRADUACAO: 'graduate',
  TECNICO: 'technician',
}

const invert = <K extends string, V extends string>(record: Record<K, V>) =>
  Object.fromEntries(Object.entries(record).map(([key, value]) => [value, key])) as Record<V, K>

const MODALITY_TO_API = invert(MODALITY)
const ROW_STATUS_TO_API = invert(ROW_STATUS)

export const toModality = (value: string) => MODALITY[value as ApiModality]
export const toFormStatus = (value: ApiFormStatus) => FORM_STATUS[value]
export const toLinkType = (value: ApiLinkType) => LINK_TYPE[value]
export const toApiModality = (value: Modality) => MODALITY_TO_API[value]

/** Sessão já salva na ficha, com a situação do prontuário dela (o texto nunca vem aqui). */
export interface FormSession {
  id: string
  date: string
  /** null: a sessão ainda não tem prontuário (para o supervisor, rascunho também vem null). */
  recordId: string | null
  recordStatus: SessionRecordStatus | null
}

export interface FormRow {
  /** Id da linha salva, ou id temporário gerado no navegador para linha nova. */
  id: string
  serviceUserId: string
  serviceUserName: string
  modality: Modality
  status: RowStatus
  note: string
  dates: string[]
  /** Sessões como estão no servidor (vazio em linha nova); `dates` é o que está sendo editado. */
  sessions: FormSession[]
}

export interface MonthlyForm {
  /** null enquanto a ficha nunca foi salva. */
  id: string | null
  linkId: string
  reference: string
  status: MonthlyFormStatus
  submittedAt: string | null
  deadline: string
  editable: boolean
  noSessions: boolean
  noSessionsReason: string
  returnReason: string | null
  rows: FormRow[]
}

export interface FormSummary {
  id: string
  linkId: string
  reference: string
  status: MonthlyFormStatus
  submittedAt: string | null
  sessionCount: number
  returnReason: string | null
}

/** Quem tem duplo vínculo (ex.: estágio e extensão) tem uma ficha por vínculo, cada uma com seu supervisor. */
export interface PractitionerLink {
  id: string
  type: LinkType
  project: string | null
  supervisorName: string | null
  /** Ativo no mês corrente. Vínculo inativo (encerrado) só serve para dar nome às fichas do histórico. */
  active: boolean
  /** Ficha do mês corrente; sempre null em vínculo inativo. */
  currentForm: FormSummary | null
}

export interface MyMonthlyForms {
  currentReference: string
  currentDeadline: string
  links: PractitionerLink[]
  history: FormSummary[]
  /** Meses passados sem ficha nenhuma (desde o início do vínculo ou da adoção do sistema), do mais antigo ao mais recente. */
  missing: MissingForm[]
}

/** Mês passado de um vínculo que ainda não tem ficha: dá para preencher atrasado. */
export interface MissingForm {
  linkId: string
  reference: string
  deadline: string
}

export interface MonthlyFormInput {
  noSessions: boolean
  noSessionsReason: string
  rows: FormRow[]
}

interface ApiRow {
  id: string
  serviceUserId: string
  serviceUserName: string
  modality: ApiModality
  status: ApiRowStatus
  note: string | null
  dates: string[]
  sessions: (Omit<FormSession, 'recordStatus'> & { recordStatus: ApiSessionRecordStatus | null })[]
}

export interface ApiForm {
  id: string | null
  linkId: string
  reference: string
  status: ApiFormStatus
  submittedAt: string | null
  deadline: string
  editable: boolean
  noSessions: boolean
  noSessionsReason: string | null
  returnReason: string | null
  rows: ApiRow[]
}

interface ApiSummary {
  id: string
  linkId: string
  reference: string
  status: ApiFormStatus
  submittedAt: string | null
  sessionCount: number
  returnReason: string | null
}

interface ApiMyForms {
  currentReference: string
  currentDeadline: string
  /** Os ativos vêm primeiro. */
  links: {
    id: string
    type: ApiLinkType
    project: string | null
    supervisorName: string | null
    active: boolean
    currentForm: ApiSummary | null
  }[]
  history: ApiSummary[]
  missing: MissingForm[]
}

const toSummary = (summary: ApiSummary): FormSummary => ({ ...summary, status: FORM_STATUS[summary.status] })

export const toForm = (form: ApiForm): MonthlyForm => ({
  ...form,
  status: FORM_STATUS[form.status],
  noSessionsReason: form.noSessionsReason ?? '',
  rows: form.rows.map((row) => ({
    ...row,
    modality: MODALITY[row.modality],
    status: ROW_STATUS[row.status],
    note: row.note ?? '',
    sessions: row.sessions.map((session) => ({
      ...session,
      recordStatus: session.recordStatus && toSessionRecordStatus(session.recordStatus),
    })),
  })),
})

export async function fetchMyMonthlyForms(): Promise<MyMonthlyForms> {
  const { data } = await http.get<ApiMyForms>('/monthly-forms/me')
  return {
    ...data,
    links: data.links.map((link) => ({
      ...link,
      type: LINK_TYPE[link.type],
      currentForm: link.currentForm && toSummary(link.currentForm),
    })),
    history: data.history.map(toSummary),
  }
}

/** Se a ficha nunca foi salva, vem um rascunho vazio (id null). */
export async function fetchMonthlyForm(linkId: string, reference: string): Promise<MonthlyForm> {
  const { data } = await http.get<ApiForm>(`/monthly-forms/${linkId}/${reference}`)
  return toForm(data)
}

export async function saveMonthlyForm(linkId: string, reference: string, input: MonthlyFormInput): Promise<MonthlyForm> {
  const { data } = await http.put<ApiForm>(`/monthly-forms/${linkId}/${reference}`, {
    noSessions: input.noSessions,
    noSessionsReason: input.noSessions ? input.noSessionsReason : null,
    rows: input.rows.map((row) => ({
      id: row.id,
      serviceUserId: row.serviceUserId,
      modality: MODALITY_TO_API[row.modality],
      status: ROW_STATUS_TO_API[row.status],
      note: row.note || null,
      dates: row.dates,
    })),
  })
  return toForm(data)
}

/** O back valida e responde 422 com `errors` quando falta algo. */
export async function submitMonthlyForm(id: string): Promise<MonthlyForm> {
  const { data } = await http.post<ApiForm>(`/monthly-forms/${id}/submit`)
  return toForm(data)
}
