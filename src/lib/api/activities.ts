import { http } from './http'

export type ActivityCategory = 'group' | 'workshop' | 'lecture' | 'event' | 'supervision' | 'other'
export type ApiActivityCategory = 'GRUPO' | 'OFICINA' | 'PALESTRA' | 'EVENTO' | 'SUPERVISAO' | 'OUTRA'

const ACTIVITY_CATEGORY: Record<ApiActivityCategory, ActivityCategory> = {
  GRUPO: 'group',
  OFICINA: 'workshop',
  PALESTRA: 'lecture',
  EVENTO: 'event',
  SUPERVISAO: 'supervision',
  OUTRA: 'other',
}

const API_ACTIVITY_CATEGORY = Object.fromEntries(Object.entries(ACTIVITY_CATEGORY).map(([api, category]) => [category, api])) as Record<
  ActivityCategory,
  ApiActivityCategory
>

export const toActivityCategory = (value: ApiActivityCategory) => ACTIVITY_CATEGORY[value]

export interface PersonRef {
  id: string
  name: string
}

/** `own`: projeto próprio do SEPA, que fica fora do relatório do Interações. */
export interface ProjectRef {
  id: string
  name: string
  own: boolean
}

export interface Activity {
  id: string
  date: string
  title: string
  category: ActivityCategory
  project: ProjectRef | null
  atSepa: boolean
  location: string | null
  participations: number
  supervisor: PersonRef | null
  attendees: PersonRef[]
}

export interface ActivityOptions {
  projects: ProjectRef[]
  /** Cada supervisor com os atuantes que acompanha hoje, para marcar os presentes da supervisão. */
  supervisors: (PersonRef & { practitioners: PersonRef[] })[]
}

export interface ActivityPeriod {
  start: string
  end: string
}

export interface ActivityInput {
  date: string
  title: string
  category: ActivityCategory
  projectId: string | null
  atSepa: boolean
  location: string | null
  participations: number | null
  supervisorId: string | null
  attendeeIds: string[]
}

type ApiActivity = Omit<Activity, 'category'> & { category: ApiActivityCategory }

const toActivity = (activity: ApiActivity): Activity => ({ ...activity, category: toActivityCategory(activity.category) })

export async function fetchActivities(period: ActivityPeriod): Promise<Activity[]> {
  const { data } = await http.get<ApiActivity[]>('/activities', { params: period })
  return data.map(toActivity)
}

export async function fetchActivityOptions(): Promise<ActivityOptions> {
  const { data } = await http.get<ActivityOptions>('/activities/options')
  return data
}

export async function createActivity(input: ActivityInput): Promise<Activity> {
  const { data } = await http.post<ApiActivity>('/activities', { ...input, category: API_ACTIVITY_CATEGORY[input.category] })
  return toActivity(data)
}
