import type { MaterialSymbol } from 'material-symbols'
import type { BadgeTone } from '@/components/ui/Badge'
import type { OptionTone } from '@/components/ui/SelectMenu'
import type { SessionRecord, SessionRecordAction, SessionRecordStatus } from '@/lib/api/sessionRecords'

export const SESSION_RECORD_STATUS_BADGES: Record<SessionRecordStatus, { tone: BadgeTone; label: string }> = {
  draft: { tone: 'neutral', label: 'Rascunho' },
  awaitingSupervisor: { tone: 'info', label: 'Aguardando supervisor' },
  returned: { tone: 'warning', label: 'Devolvido com comentário' },
  validated: { tone: 'success', label: 'Validado' },
}

export const SESSION_RECORD_STATUS_TONES: Record<SessionRecordStatus, OptionTone> = {
  draft: 'neutral',
  awaitingSupervisor: 'info',
  returned: 'warning',
  validated: 'success',
}

/** Como uma data de sessão aparece na ficha conforme o prontuário dela. */
export const SESSION_STYLES: Record<SessionRecordStatus | 'none', { icon: MaterialSymbol; color: string; label: string }> = {
  none: { icon: 'note_add', color: 'text-red-600 dark:text-red-400', label: 'sem prontuário' },
  draft: { icon: 'edit_note', color: 'text-slate-500 dark:text-slate-400', label: 'prontuário em rascunho' },
  awaitingSupervisor: { icon: 'schedule', color: 'text-sepa-600 dark:text-sepa-300', label: 'prontuário aguardando supervisor' },
  returned: { icon: 'undo', color: 'text-amber-600 dark:text-amber-400', label: 'prontuário devolvido' },
  validated: { icon: 'check_circle', color: 'text-emerald-600 dark:text-emerald-400', label: 'prontuário validado' },
}

export const SESSION_RECORD_ACTIONS: Record<SessionRecordAction, { label: string; icon: MaterialSymbol; color: string }> = {
  created: { label: 'Rascunho criado', icon: 'edit_note', color: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' },
  submitted: { label: 'Enviado ao supervisor', icon: 'send', color: 'bg-sepa-50 text-sepa-700 dark:bg-sepa-400/15 dark:text-sepa-200' },
  resubmitted: { label: 'Corrigido e reenviado', icon: 'send', color: 'bg-sepa-50 text-sepa-700 dark:bg-sepa-400/15 dark:text-sepa-200' },
  returned: {
    label: 'Devolvido pelo supervisor',
    icon: 'undo',
    color: 'bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300',
  },
  validated: {
    label: 'Validado pelo supervisor',
    icon: 'check_circle',
    color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300',
  },
}

/** Para o supervisor, o que espera por ele vem primeiro. */
export const SUPERVISOR_ORDER: Record<SessionRecordStatus, number> = { awaitingSupervisor: 0, returned: 1, validated: 2, draft: 3 }

export function sortRecords(records: SessionRecord[], order: Record<SessionRecordStatus, number>) {
  return [...records].sort((a, b) => order[a.status] - order[b.status] || b.date.localeCompare(a.date))
}

/** Último comentário do supervisor (devolução ou validação). */
export function lastSupervisorComment(record: SessionRecord) {
  return [...record.events].reverse().find((event) => event.comment && (event.action === 'returned' || event.action === 'validated'))
}

/** Última devolução, para mostrar o pedido de correção a quem atendeu. */
export function lastReturn(record: SessionRecord) {
  return [...record.events].reverse().find((event) => event.action === 'returned')
}
