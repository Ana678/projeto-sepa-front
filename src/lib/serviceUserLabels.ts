import type { BadgeTone } from '@/components/ui/Badge'
import type { LimitStatus, Outcome, UfrnLink } from '@/lib/api/serviceUsers'

export const LIMIT_BADGES: Record<LimitStatus, { tone: BadgeTone; label: string }> = {
  noSessions: { tone: 'neutral', label: 'Sem sessão validada' },
  withinLimit: { tone: 'success', label: 'No prazo' },
  nearOneYear: { tone: 'warning', label: 'Perto de 1 ano' },
  overOneYear: { tone: 'error', label: 'Passou de 1 ano' },
  extended: { tone: 'info', label: 'Em prorrogação' },
  overTwoYears: { tone: 'error', label: 'Passou de 2 anos' },
  closed: { tone: 'neutral', label: 'Encerrado' },
}

export const UFRN_LINK_LABELS: Record<UfrnLink, string> = {
  external: 'Comunidade externa',
  student: 'Aluno',
  staff: 'Servidor',
  contractor: 'Terceirizado',
  unidentified: 'Não identificado',
}

export const OUTCOME_LABELS: Record<Outcome, string> = {
  inService: 'Em atendimento',
  droppedOut: 'Desistência',
  lostSpotForAbsences: 'Perda de vaga por faltas',
  discharged: 'Alta / encerrado',
  referredInternally: 'Encaminhado (interno)',
  referredExternally: 'Encaminhado (externo)',
  waitingList: 'Lista de espera',
  suspended: 'Suspenso',
  continuesNextYear: 'Segue no próximo ano',
}

export const OUTCOMES = Object.keys(OUTCOME_LABELS) as Outcome[]

/** Só faz sentido prorrogar quem está chegando ou já passou de 1 ano. */
export const canExtend = (limit: LimitStatus) => limit === 'nearOneYear' || limit === 'overOneYear'

export function formatServiceTime(months: number): string {
  if (months < 1) return 'menos de 1 mês'
  const years = Math.floor(months / 12)
  const rest = months % 12
  const yearText = years === 1 ? '1 ano' : `${years} anos`
  const monthText = rest === 1 ? '1 mês' : `${rest} meses`
  if (years === 0) return monthText
  return rest === 0 ? yearText : `${yearText} e ${monthText}`
}
