import type { BadgeTone } from '@/components/ui/Badge'
import type { ClearanceLink, ClearanceStatus } from '@/lib/api/clearance'
import { linkLabel } from '@/lib/monthlyFormLabels'

export const CLEARANCE_BADGES: Record<ClearanceStatus, { tone: BadgeTone; label: string }> = {
  cleared: { tone: 'success', label: 'Pode entregar a chave' },
  exception: { tone: 'info', label: 'Pode entregar (exceção)' },
  awaiting: { tone: 'warning', label: 'Não entregar' },
  blocked: { tone: 'error', label: 'Não entregar' },
}

export const clearanceLinksLabel = (links: ClearanceLink[]) => links.map(linkLabel).join(' / ')

/**
 * A janela de salas vai do dia 16 ao dia 15: até o dia 15 ainda vale a janela
 * que começou no mês anterior. Mesma regra do back (LiberacaoService).
 */
export function clearanceWindow(today: string): { start: string; end: string } {
  const [year, month, day] = today.split('-').map(Number)
  const startMonth = day <= 15 ? month - 1 : month
  const start = new Date(year, startMonth - 1, 16)
  const end = new Date(year, startMonth, 15)
  const iso = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  return { start: iso(start), end: iso(end) }
}
