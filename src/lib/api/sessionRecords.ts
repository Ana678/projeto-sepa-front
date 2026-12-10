import { http } from './http'
import { type Modality, toModality } from './monthlyForms'

/* Prontuário por sessão. O back manda os enums Java; o mapeamento para os valores do front fica só neste arquivo. */

export type SessionRecordStatus = 'draft' | 'awaitingSupervisor' | 'returned' | 'validated'
export type SessionRecordAction = 'created' | 'submitted' | 'returned' | 'resubmitted' | 'validated'

export type ApiSessionRecordStatus = 'RASCUNHO' | 'AGUARDANDO_SUPERVISOR' | 'DEVOLVIDO' | 'VALIDADO'
type ApiAction = 'CRIADO' | 'ENVIADO' | 'DEVOLVIDO' | 'REENVIADO' | 'VALIDADO'

const STATUS: Record<ApiSessionRecordStatus, SessionRecordStatus> = {
  RASCUNHO: 'draft',
  AGUARDANDO_SUPERVISOR: 'awaitingSupervisor',
  DEVOLVIDO: 'returned',
  VALIDADO: 'validated',
}

const ACTION: Record<ApiAction, SessionRecordAction> = {
  CRIADO: 'created',
  ENVIADO: 'submitted',
  DEVOLVIDO: 'returned',
  REENVIADO: 'resubmitted',
  VALIDADO: 'validated',
}

export const toSessionRecordStatus = (value: ApiSessionRecordStatus) => STATUS[value]

/** Mínimo de texto para enviar ao supervisor (mesma regra do back). */
export const MIN_TEXT_TO_SUBMIT = 30

export interface SessionRecordEvent {
  action: SessionRecordAction
  authorName: string
  comment: string | null
  occurredAt: string
}

export interface SessionRecord {
  id: string
  sessionId: string
  date: string
  serviceUserId: string
  serviceUserName: string
  modality: Modality
  practitionerName: string
  supervisorName: string | null
  status: SessionRecordStatus
  text: string
  events: SessionRecordEvent[]
}

/** Sessão declarada na ficha que ainda não tem prontuário. */
export interface SessionWithoutRecord {
  sessionId: string
  date: string
  serviceUserId: string
  serviceUserName: string
  modality: Modality
  supervisorName: string | null
}

export interface MySessionRecords {
  records: SessionRecord[]
  sessionsWithoutRecord: SessionWithoutRecord[]
}

export interface SaveSessionRecordInput {
  text: string
  /** true: envia (ou reenvia) ao supervisor; false: só salva o rascunho/correção. */
  submit: boolean
  /** Resposta opcional ao supervisor, no reenvio de um prontuário devolvido. */
  reply?: string
}

interface ApiSessionRecord extends Omit<SessionRecord, 'modality' | 'status' | 'events'> {
  modality: string
  status: ApiSessionRecordStatus
  events: (Omit<SessionRecordEvent, 'action'> & { action: ApiAction })[]
}

interface ApiMySessionRecords {
  records: ApiSessionRecord[]
  sessionsWithoutRecord: (Omit<SessionWithoutRecord, 'modality'> & { modality: string })[]
}

const toRecord = (record: ApiSessionRecord): SessionRecord => ({
  ...record,
  modality: toModality(record.modality),
  status: STATUS[record.status],
  events: record.events.map((event) => ({ ...event, action: ACTION[event.action] })),
})

// ---------- quem atendeu ----------

export async function fetchMySessionRecords(): Promise<MySessionRecords> {
  const { data } = await http.get<ApiMySessionRecords>('/session-records/me')
  return {
    records: data.records.map(toRecord),
    sessionsWithoutRecord: data.sessionsWithoutRecord.map((session) => ({ ...session, modality: toModality(session.modality) })),
  }
}

export async function fetchMySessionRecord(id: string): Promise<SessionRecord> {
  const { data } = await http.get<ApiSessionRecord>(`/session-records/${id}`)
  return toRecord(data)
}

export async function createSessionRecord(sessionId: string, input: SaveSessionRecordInput): Promise<SessionRecord> {
  const { data } = await http.post<ApiSessionRecord>('/session-records', { sessionId, text: input.text, submit: input.submit })
  return toRecord(data)
}

/** Envia vários rascunhos ao supervisor: ou vão todos, ou nenhum (a mensagem de erro diz quais datas corrigir). */
export async function submitSessionRecordDrafts(ids: string[]): Promise<SessionRecord[]> {
  const { data } = await http.post<ApiSessionRecord[]>('/session-records/submit-drafts', { ids })
  return data.map(toRecord)
}

export async function updateSessionRecord(id: string, input: SaveSessionRecordInput): Promise<SessionRecord> {
  const { data } = await http.put<ApiSessionRecord>(`/session-records/${id}`, {
    text: input.text,
    submit: input.submit,
    reply: input.reply?.trim() || null,
  })
  return toRecord(data)
}

// ---------- supervisor ----------

export async function fetchSupervisedSessionRecords(): Promise<SessionRecord[]> {
  const { data } = await http.get<ApiSessionRecord[]>('/review/session-records')
  return data.map(toRecord)
}

export async function fetchSupervisedSessionRecord(id: string): Promise<SessionRecord> {
  const { data } = await http.get<ApiSessionRecord>(`/review/session-records/${id}`)
  return toRecord(data)
}

export async function validateSessionRecord(id: string, comment: string): Promise<SessionRecord> {
  const { data } = await http.post<ApiSessionRecord>(`/review/session-records/${id}/validate`, { comment: comment.trim() || null })
  return toRecord(data)
}

export async function returnSessionRecord(id: string, comment: string): Promise<SessionRecord> {
  const { data } = await http.post<ApiSessionRecord>(`/review/session-records/${id}/return`, { comment: comment.trim() })
  return toRecord(data)
}
