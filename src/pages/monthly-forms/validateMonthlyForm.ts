import type { FormSession, MonthlyFormInput } from '@/lib/api/monthlyForms'
import { formatDayMonth, monthBounds } from '@/lib/utils'

/** Mesmos formato e códigos do MonthlyFormValidator do back. Quem decide é o back; esta cópia só mostra os erros durante a digitação. */
export interface FormError {
  /** Id da linha, ou 'general' para a ficha toda. */
  target: string
  code: string
  message: string
}

export const GENERAL = 'general'

/** Regras da ficha que valem enquanto ela é preenchida. O prontuário fica em sessionRecordErrors: só impede o envio. */
export function validateMonthlyForm(form: MonthlyFormInput, reference: string): FormError[] {
  const errors: FormError[] = []
  const { first, last } = monthBounds(reference)

  if (form.noSessions) {
    if (!form.noSessionsReason.trim()) {
      errors.push({ target: GENERAL, code: 'NO_SESSIONS_REASON_REQUIRED', message: 'Explique por que não houve atendimentos no mês.' })
    }
    return errors
  }

  if (form.rows.length === 0) {
    errors.push({
      target: GENERAL,
      code: 'NO_ROWS',
      message: 'Adicione ao menos um usuário atendido ou marque que não houve atendimentos.',
    })
  }

  const seenUserModality = new Set<string>()

  for (const row of form.rows) {
    const add = (code: string, message: string) => errors.push({ target: row.id, code, message })

    if (!row.serviceUserId) add('SERVICE_USER_REQUIRED', 'Selecione o usuário.')
    if (row.dates.length === 0) add('DATES_REQUIRED', 'Adicione as datas das sessões.')

    const outside = row.dates.filter((date) => date < first || date > last)
    if (outside.length) add('DATE_OUTSIDE_MONTH', `${outside.map(formatDayMonth).join(', ')} não é deste mês.`)

    const repeated = [...new Set(row.dates.filter((date, index) => row.dates.indexOf(date) !== index))]
    if (repeated.length) add('DUPLICATE_DATE', `Data repetida: ${repeated.map(formatDayMonth).join(', ')}.`)

    if (row.status === 'referred' && !row.note.trim()) add('REFERRAL_NOTE_REQUIRED', 'Informe para onde foi o encaminhamento.')

    const key = `${row.modality}|${row.serviceUserId}`
    if (row.serviceUserId && seenUserModality.has(key)) add('DUPLICATE_SERVICE_USER', 'Usuário repetido nesta modalidade.')
    seenUserModality.add(key)
  }

  return errors
}

/**
 * A ficha só é enviada com o prontuário de cada sessão já enviado ao supervisor (SESSION_RECORD_* no back).
 * `sessionsOf` dá as sessões salvas da linha: data marcada e não salva ainda não tem prontuário.
 * Fica fora de validateMonthlyForm porque não impede salvar o rascunho, só enviar.
 * `isShortDraft`: o rascunho (pelo id) tem texto curto demais para ir junto com a ficha.
 */
export function sessionRecordErrors(
  form: MonthlyFormInput,
  reference: string,
  sessionsOf: (rowId: string) => FormSession[],
  isShortDraft: (recordId: string) => boolean = () => false,
): FormError[] {
  if (form.noSessions) return []
  const errors: FormError[] = []
  const { first, last } = monthBounds(reference)

  for (const row of form.rows) {
    if (!row.serviceUserId) continue
    const dates = [...new Set(row.dates.filter((date) => date >= first && date <= last))]
    const statusOf = (date: string) => sessionsOf(row.id).find((session) => session.date === date)?.recordStatus ?? null
    const missing = dates.filter((date) => !statusOf(date))
    const drafts = dates.filter((date) => statusOf(date) === 'draft')
    const shortDrafts = dates.filter((date) => {
      const session = sessionsOf(row.id).find((candidate) => candidate.date === date)
      return session?.recordStatus === 'draft' && session.recordId !== null && isShortDraft(session.recordId)
    })
    if (shortDrafts.length) {
      errors.push({
        target: row.id,
        code: 'SESSION_RECORD_SHORT',
        message: `Prontuário curto demais para enviar: ${shortDrafts.map(formatDayMonth).join(', ')}. Clique na data e complete as anotações.`,
      })
    }
    if (missing.length) {
      errors.push({
        target: row.id,
        code: 'SESSION_RECORD_MISSING',
        message: `Sem prontuário: ${missing.map(formatDayMonth).join(', ')}. Clique na data para registrar.`,
      })
    }
    if (drafts.length) {
      errors.push({
        target: row.id,
        code: 'SESSION_RECORD_DRAFT',
        message: `Prontuário em rascunho: ${drafts.map(formatDayMonth).join(', ')}. Clique na data e envie o prontuário.`,
      })
    }
  }

  return errors
}
