import type { BadgeTone } from '@/components/ui/Badge'
import type { OptionTone } from '@/components/ui/SelectMenu'
import type { LinkType, Modality, MonthlyFormStatus, PractitionerLink, RowStatus } from '@/lib/api/monthlyForms'
import type { FormEventType } from '@/lib/api/review'

export const MODALITIES: Modality[] = [
  'psychologicalDuty',
  'psychotherapy',
  'neuropsychology',
  'psychologicalCare',
  'psychopedagogy',
  'group',
  'other',
]

export const MODALITY_LABELS: Record<Modality, string> = {
  psychologicalDuty: 'Plantão Psicológico',
  psychotherapy: 'Psicoterapia',
  neuropsychology: 'Neuropsicologia',
  psychologicalCare: 'Atenção Psicológica',
  psychopedagogy: 'Psicopedagogia',
  group: 'Grupo',
  other: 'Outra',
}

export const LINK_TYPE_LABELS: Record<LinkType, string> = {
  fourthYear: '4º ano',
  fifthYear: '5º ano',
  extension: 'Extensão',
  graduate: 'Pós-graduação',
  technician: 'Técnico',
}

/** Nome do vínculo nas telas: "Estágio · 4º ano", "Extensão · Projeto Acolher". */
export function linkLabel(link: Pick<PractitionerLink, 'type' | 'project'>): string {
  const internship = link.type === 'fourthYear' || link.type === 'fifthYear'
  return [internship && 'Estágio', LINK_TYPE_LABELS[link.type], link.project].filter(Boolean).join(' · ')
}

/** Vínculo + supervisor, para subtítulos. */
export function linkDescription(link: Pick<PractitionerLink, 'type' | 'project' | 'supervisorName'>): string {
  return [linkLabel(link), link.supervisorName && `Supervisão: ${link.supervisorName}`].filter(Boolean).join(' · ')
}

export const FORM_STATUS_BADGES: Record<MonthlyFormStatus, { tone: BadgeTone; label: string }> = {
  draft: { tone: 'neutral', label: 'Rascunho' },
  awaitingSupervisor: { tone: 'info', label: 'Aguardando supervisor' },
  validated: { tone: 'success', label: 'Validada' },
  returned: { tone: 'warning', label: 'Devolvida p/ correção' },
  late: { tone: 'error', label: 'Atrasada' },
}

export const ROW_STATUS_OPTIONS: { value: RowStatus; label: string; description?: string; tone: OptionTone }[] = [
  { value: 'ongoing', label: 'Segue em atendimento', tone: 'neutral' },
  { value: 'startedThisMonth', label: 'Iniciou neste mês', description: 'Primeiro atendimento do usuário', tone: 'info' },
  { value: 'droppedOut', label: 'Desistiu', description: 'Desistência pelo usuário', tone: 'warning' },
  { value: 'lostSpotForAbsences', label: 'Perdeu a vaga por faltas', tone: 'warning' },
  { value: 'discharged', label: 'Alta / encerramento', description: 'Processo encerrado', tone: 'success' },
  { value: 'referred', label: 'Encaminhado', description: 'Interno, externo ou lista de espera', tone: 'info' },
]

export const FORM_EVENT_LABELS: Record<FormEventType, string> = {
  created: 'Criada',
  submitted: 'Enviada',
  returned: 'Devolvida para correção',
  resubmitted: 'Reenviada',
  validated: 'Validada',
  changed: 'Alterada',
}
