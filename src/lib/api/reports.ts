import { http } from './http'
import { type ApiLinkType, type LinkType, type Modality, toApiModality, toLinkType, toModality } from './monthlyForms'

export type ReportTab = 'management' | 'interactions' | 'supervisions'
export type UfrnLink = 'external' | 'student' | 'staff' | 'contractor' | 'unidentified'
export type ActivityCategory = 'group' | 'workshop' | 'lecture' | 'event' | 'other'

type ApiUfrnLink = 'EXTERNO' | 'ALUNO' | 'SERVIDOR' | 'TERCEIRIZADO' | 'NAO_IDENTIFICADO'
type ApiActivityCategory = 'GRUPO' | 'OFICINA' | 'PALESTRA' | 'EVENTO' | 'OUTRA'

const UFRN_LINK: Record<ApiUfrnLink, UfrnLink> = {
  EXTERNO: 'external',
  ALUNO: 'student',
  SERVIDOR: 'staff',
  TERCEIRIZADO: 'contractor',
  NAO_IDENTIFICADO: 'unidentified',
}

const ACTIVITY_CATEGORY: Record<ApiActivityCategory, ActivityCategory> = {
  GRUPO: 'group',
  OFICINA: 'workshop',
  PALESTRA: 'lecture',
  EVENTO: 'event',
  OUTRA: 'other',
}

export interface ReportFilters {
  start: string
  end: string
  modality?: Modality
}

/** Até onde os dados chegam: o último mês com ficha validada e as fichas do período que ainda faltam validar. */
export interface Coverage {
  start: string
  end: string
  lastValidatedReference: string | null
  pendingForms: number
}

export interface Attendance {
  uniqueUsers: number
  sessions: number
  usersByModalityCount: { modalities: number; users: number }[]
  byModality: { modality: Modality; users: number; sessions: number; usersByUfrnLink: Partial<Record<UfrnLink, number>> }[]
  usersByUfrnLink: Partial<Record<UfrnLink, number>>
  studentsByCourse: { course: string; users: number }[]
  sessionsByPractitionerLink: Partial<Record<LinkType, number>>
}

export interface ActivitySummary {
  category: ActivityCategory
  activities: number
  participations: number
}

/** Gestão (atividades no SEPA) e Interações (ações fora do SEPA) têm o mesmo formato. */
export interface AttendanceReport {
  coverage: Coverage
  attendance: Attendance
  activities: ActivitySummary[]
}

export interface SupervisionsReport {
  coverage: Coverage
  rows: { supervisorName: string; reference: string; meetings: number; participations: number }[]
}

interface ApiAttendance extends Omit<Attendance, 'byModality' | 'usersByUfrnLink' | 'sessionsByPractitionerLink'> {
  byModality: { modality: string; users: number; sessions: number; usersByUfrnLink: Partial<Record<ApiUfrnLink, number>> }[]
  usersByUfrnLink: Partial<Record<ApiUfrnLink, number>>
  sessionsByPractitionerLink: Partial<Record<ApiLinkType, number>>
}

interface ApiActivitySummary extends Omit<ActivitySummary, 'category'> {
  category: ApiActivityCategory
}

const mapKeys = <K extends string, V extends string>(record: Partial<Record<K, number>>, toKey: (key: K) => V) =>
  Object.fromEntries(Object.entries(record).map(([key, value]) => [toKey(key as K), value])) as Partial<Record<V, number>>

const toAttendance = (attendance: ApiAttendance): Attendance => ({
  ...attendance,
  byModality: attendance.byModality.map((row) => ({
    ...row,
    modality: toModality(row.modality),
    usersByUfrnLink: mapKeys(row.usersByUfrnLink, (key) => UFRN_LINK[key]),
  })),
  usersByUfrnLink: mapKeys(attendance.usersByUfrnLink, (key) => UFRN_LINK[key]),
  sessionsByPractitionerLink: mapKeys(attendance.sessionsByPractitionerLink, toLinkType),
})

const toActivities = (activities: ApiActivitySummary[]): ActivitySummary[] =>
  activities.map((activity) => ({ ...activity, category: ACTIVITY_CATEGORY[activity.category] }))

const toParams = ({ start, end, modality }: ReportFilters) => ({ start, end, modality: modality && toApiModality(modality) })

export async function fetchManagementReport(filters: ReportFilters): Promise<AttendanceReport> {
  const { data } = await http.get<{ coverage: Coverage; attendance: ApiAttendance; activities: ApiActivitySummary[] }>(
    '/reports/management',
    { params: toParams(filters) },
  )
  return { coverage: data.coverage, attendance: toAttendance(data.attendance), activities: toActivities(data.activities) }
}

export async function fetchInteractionsReport(filters: ReportFilters): Promise<AttendanceReport> {
  const { data } = await http.get<{ coverage: Coverage; attendance: ApiAttendance; actionsOutsideSepa: ApiActivitySummary[] }>(
    '/reports/interactions',
    { params: toParams(filters) },
  )
  return { coverage: data.coverage, attendance: toAttendance(data.attendance), activities: toActivities(data.actionsOutsideSepa) }
}

export async function fetchSupervisionsReport({ start, end }: ReportFilters): Promise<SupervisionsReport> {
  const { data } = await http.get<SupervisionsReport>('/reports/supervisions', { params: { start, end } })
  return data
}
