import type { ActivityCategory, ReportTab, UfrnLink } from '@/lib/api/reports'

export const REPORT_TABS: { value: ReportTab; label: string; title: string; description: string }[] = [
  { value: 'management', label: 'Gestão', title: 'Relatório de Gestão', description: 'Os quadros do relatório anual de gestão.' },
  {
    value: 'interactions',
    label: 'Interações',
    title: 'Relatório do Interações',
    description: 'Para o relatório do Interações (SIGAA), com as ações fora do SEPA.',
  },
  {
    value: 'supervisions',
    label: 'Supervisões',
    title: 'Relatório de Supervisões',
    description: 'Encontros e participações por supervisor e mês.',
  },
]

export const UFRN_LINK_LABELS: Record<UfrnLink, string> = {
  external: 'Comunidade externa',
  student: 'Aluno',
  staff: 'Servidor',
  contractor: 'Terceirizado',
  unidentified: 'Não identificado',
}

export const UFRN_LINKS = Object.keys(UFRN_LINK_LABELS) as UfrnLink[]

export const ACTIVITY_CATEGORY_LABELS: Record<ActivityCategory, string> = {
  group: 'Grupo',
  workshop: 'Oficina',
  lecture: 'Palestra',
  event: 'Evento',
  other: 'Outra',
}
