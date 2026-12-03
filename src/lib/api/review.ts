import { http } from './http'
import {
  type ApiForm,
  type ApiFormStatus,
  type ApiLinkType,
  type LinkType,
  type MonthlyForm,
  type MonthlyFormStatus,
  toForm,
  toFormStatus,
  toLinkType,
} from './monthlyForms'

export type FormEventType = 'created' | 'submitted' | 'returned' | 'resubmitted' | 'validated' | 'changed'
type ApiEventType = 'CRIADA' | 'ENVIADA' | 'DEVOLVIDA' | 'REENVIADA' | 'VALIDADA' | 'ALTERADA'

const EVENT_TYPE: Record<ApiEventType, FormEventType> = {
  CRIADA: 'created',
  ENVIADA: 'submitted',
  DEVOLVIDA: 'returned',
  REENVIADA: 'resubmitted',
  VALIDADA: 'validated',
  ALTERADA: 'changed',
}

export interface PendingForm {
  id: string
  reference: string
  practitionerName: string
  linkType: LinkType
  project: string | null
  submittedAt: string | null
  reviewDeadline: string
  sessionCount: number
}

export interface NotSubmitted {
  linkId: string
  practitionerName: string
  linkType: LinkType
  project: string | null
  /** null: a ficha nem foi iniciada. */
  status: MonthlyFormStatus | null
  sessionCount: number
}

export interface ReviewQueue {
  currentReference: string
  currentDeadline: string
  currentReviewDeadline: string
  toReview: PendingForm[]
  notSubmitted: NotSubmitted[]
}

export interface FormEvent {
  type: FormEventType
  authorName: string
  description: string | null
  occurredAt: string
}

export interface RoomException {
  validUntil: string
  reason: string
  supervisorName: string
}

export interface ReviewForm {
  practitionerName: string
  linkType: LinkType
  project: string | null
  reviewDeadline: string
  form: MonthlyForm
  history: FormEvent[]
  roomException: RoomException | null
}

export interface ReturnFormInput {
  reason: string
  /** null: não pode usar as salas enquanto corrige. */
  roomsAllowedUntil: string | null
}

type ApiLinkInfo = { linkType: ApiLinkType }

interface ApiQueue {
  currentReference: string
  currentDeadline: string
  currentReviewDeadline: string
  toReview: (Omit<PendingForm, 'linkType'> & ApiLinkInfo)[]
  notSubmitted: (Omit<NotSubmitted, 'linkType' | 'status'> & ApiLinkInfo & { status: ApiFormStatus | null })[]
}

interface ApiReviewForm {
  practitionerName: string
  linkType: ApiLinkType
  project: string | null
  reviewDeadline: string
  form: ApiForm
  history: (Omit<FormEvent, 'type'> & { type: ApiEventType })[]
  roomException: RoomException | null
}

const toReviewForm = (data: ApiReviewForm): ReviewForm => ({
  ...data,
  linkType: toLinkType(data.linkType),
  form: toForm(data.form),
  history: data.history.map((event) => ({ ...event, type: EVENT_TYPE[event.type] })),
})

export async function fetchReviewQueue(): Promise<ReviewQueue> {
  const { data } = await http.get<ApiQueue>('/review/queue')
  return {
    ...data,
    toReview: data.toReview.map((form) => ({ ...form, linkType: toLinkType(form.linkType) })),
    notSubmitted: data.notSubmitted.map((item) => ({
      ...item,
      linkType: toLinkType(item.linkType),
      status: item.status && toFormStatus(item.status),
    })),
  }
}

export async function fetchReviewForm(id: string): Promise<ReviewForm> {
  const { data } = await http.get<ApiReviewForm>(`/review/forms/${id}`)
  return toReviewForm(data)
}

export async function validateForm(id: string): Promise<ReviewForm> {
  const { data } = await http.post<ApiReviewForm>(`/review/forms/${id}/validate`)
  return toReviewForm(data)
}

export async function returnForm(id: string, input: ReturnFormInput): Promise<ReviewForm> {
  const { data } = await http.post<ApiReviewForm>(`/review/forms/${id}/return`, input)
  return toReviewForm(data)
}
