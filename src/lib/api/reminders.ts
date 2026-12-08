
import { http } from './http'

export interface SendRemindersInput {
  reference: string
  linkIds?: string[]
}

export interface SendRemindersResponse {
  enviados: number
  ignorados: number
  destinatarios: string[]
}

export interface Notification {
  id: string
  titulo: string
  mensagem: string
  referencia: string
  criadaEm: string
  lidaEm: string | null
}

export interface NotificationInbox {
  notificacoes: Notification[]
  naoLidas: number
}

export async function sendReminders(input: SendRemindersInput) {
  const { data } = await http.post<SendRemindersResponse>('/lembretes', {
    referencia: input.reference,
    vinculoIds: input.linkIds,
  })

  return data
}

export async function fetchNotifications() {
  const { data } = await http.get<NotificationInbox>('/notificacoes')
  return data
}

export async function markNotificationAsRead(id: string) {
  const { data } = await http.patch<Notification>(`/notificacoes/${id}/lida`)
  return data
}
