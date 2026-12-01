import { Alert } from '@/components/ui/Alert'
import { PageHeader } from '@/components/ui/PageHeader'
import { useMonthlyForm, useMyMonthlyForms } from '@/lib/hooks/useMonthlyForms'
import { MonthlyFormEditor } from './MonthlyFormEditor'

interface Props {
  linkId: string | null
  reference: string
}

export function FillMonthlyFormPage({ linkId, reference }: Props) {
  if (!linkId) {
    return (
      <>
        <PageHeader title="Preencher ficha do mês" />
        <Alert tone="warning" title="Nenhum vínculo cadastrado">
          Para preencher a ficha, você precisa de um vínculo ativo (estágio ou extensão). Procure o Setor de Registro.
        </Alert>
      </>
    )
  }
  return <FormLoader linkId={linkId} reference={reference} />
}

function FormLoader({ linkId, reference }: { linkId: string; reference: string }) {
  const { links } = useMyMonthlyForms()
  const form = useMonthlyForm(linkId, reference)
  const link = links.find((candidate) => candidate.id === linkId)
  if (!link) return null
  // id ou status novo (primeiro salvamento, envio) reinicia o editor a partir da cópia do servidor
  return <MonthlyFormEditor key={`${form.id ?? 'new'}-${form.status}`} form={form} link={link} />
}
