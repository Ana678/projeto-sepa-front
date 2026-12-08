import { http } from './http'
import { type ApiLinkType, type LinkType, toLinkType } from './monthlyForms'

export type PanelStatus = 'notStarted' | 'draft' | 'submitted' | 'validated'

export interface RegistryPanelSummary {
  total: number
  naoIniciadas: number
  rascunhos: number
  enviadas: number
  validadas: number
}

export interface RegistryPanelRow {
  linkId: string
  practitionerId: string
  practitionerName: string
  linkType: LinkType
  project: string | null
  supervisorName: string | null
  status: PanelStatus
  submittedAt: string | null
  sessions: number
}

export interface RegistryPanel {
  reference: string
  summary: RegistryPanelSummary
  forms: RegistryPanelRow[]
}

interface ApiRegistryPanel {
  mes: string
  resumo: RegistryPanelSummary
  fichas: {
    vinculoId: string
    atuanteId: string
    atuanteNome: string
    vinculo: ApiLinkType
    projeto: string | null
    supervisorNome: string | null
    situacao: 'NAO_INICIADA' | 'RASCUNHO' | 'ENVIADA' | 'VALIDADA'
    enviadaEm: string | null
    sessoes: number
  }[]
}

const STATUS: Record<ApiRegistryPanel['fichas'][number]['situacao'], PanelStatus> = {
  NAO_INICIADA: 'notStarted',
  RASCUNHO: 'draft',
  ENVIADA: 'submitted',
  VALIDADA: 'validated',
}

export async function fetchRegistryPanel(reference: string): Promise<RegistryPanel> {
  const { data } = await http.get<ApiRegistryPanel>(`/painel/${reference}`)

  return {
    reference: data.mes,
    summary: data.resumo,
    forms: data.fichas.map((form: any) => ({
      linkId: form.vinculoId,
      practitionerId: form.atuanteId,
      practitionerName: form.atuanteNome,
      linkType: toLinkType(form.vinculo),
      project: form.projeto,
      supervisorName: form.supervisorNome,
      status: STATUS[form.situacao as keyof typeof STATUS],
      submittedAt: form.enviadaEm,
      sessions: form.sessoes,
    })),
  }
}
