import type { MonthlyFormInput } from '@/lib/api/monthlyForms'
import { formatDayMonth, monthBounds } from '@/lib/utils'

/** Mesmos formato e códigos do MonthlyFormValidator do back. Quem decide é o back; esta cópia só mostra os erros durante a digitação. */
export interface FormError {
  /** Id da linha, ou 'general' para a ficha toda. */
  target: string
  code: string
  message: string
}

export const GENERAL = 'general'

/** A regra do prontuário fica de fora por enquanto, como no back: volta com a API de prontuário (S2 013). */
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
