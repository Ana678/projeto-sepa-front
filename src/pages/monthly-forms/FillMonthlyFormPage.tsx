import { Link } from '@tanstack/react-router'
import { Alert } from '@/components/ui/Alert'
import { PageHeader } from '@/components/ui/PageHeader'
import { ApiError } from '@/lib/api/errors'
import { useMonthlyForm, useMyMonthlyForms } from '@/lib/hooks/useMonthlyForms'
import { formatReference } from '@/lib/utils'
import { LinkChooser } from './components/LinkChooser'
import { MonthlyFormEditor } from './MonthlyFormEditor'

interface Props {
  /** null: nenhum vínculo ativo, ou mais de um e a pessoa ainda não escolheu. */
  linkId: string | null
  reference: string
}

export function FillMonthlyFormPage({ linkId, reference }: Props) {
  if (!linkId) return <NoLinkChosen />
  return <FormLoader linkId={linkId} reference={reference} />
}

function NoLinkChosen() {
  const { links, currentReference, currentDeadline } = useMyMonthlyForms()
  const activeLinks = links.filter((link) => link.active)

  if (activeLinks.length === 0) {
    return (
      <>
        <PageHeader title="Preencher ficha do mês" />
        <Alert tone="warning" title="Nenhum vínculo ativo">
          Para preencher a ficha, você precisa de um vínculo ativo (estágio ou extensão). Procure o Setor de Registro.
        </Alert>
      </>
    )
  }
  return (
    <>
      <PageHeader
        title="De qual vínculo é a ficha?"
        subtitle={`Você tem ${activeLinks.length} vínculos ativos. Cada um tem a sua ficha de ${formatReference(currentReference)}.`}
      />
      <LinkChooser links={activeLinks} reference={currentReference} deadline={currentDeadline} />
    </>
  )
}

function FormLoader({ linkId, reference }: { linkId: string; reference: string }) {
  const { links } = useMyMonthlyForms()
  const form = useMonthlyForm(linkId, reference)
  const link = links.find((candidate) => candidate.id === linkId)
  if (!link) return null
  const canSwitchLink = links.filter((candidate) => candidate.active).length > 1
  // id ou status novo (primeiro salvamento, envio) reinicia o editor a partir da cópia do servidor
  return <MonthlyFormEditor key={`${form.id ?? 'new'}-${form.status}`} form={form} link={link} canSwitchLink={canSwitchLink} />
}

/** Ex.: link para um mês em que o vínculo não estava ativo (o back responde 400 com a explicação). */
export function FillMonthlyFormError({ error }: { error: unknown }) {
  const message = error instanceof ApiError || error instanceof Error ? error.message : 'Erro inesperado.'
  return (
    <>
      <PageHeader title="Preencher ficha do mês" />
      <div className="space-y-4">
        <Alert tone="error" title="Não foi possível abrir esta ficha">
          {message}
        </Alert>
        <Link to="/monthly-forms" className="text-sm font-medium text-sepa-700 hover:underline dark:text-sepa-200">
          Voltar para Minhas fichas
        </Link>
      </div>
    </>
  )
}
