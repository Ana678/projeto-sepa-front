import { Link } from '@tanstack/react-router'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import type { LinkType } from '@/lib/api/monthlyForms'
import type { NotSubmitted } from '@/lib/api/review'
import { useReviewQueue } from '@/lib/hooks/useReview'
import { LINK_TYPE_LABELS } from '@/lib/monthlyFormLabels'
import { formatDateBR, formatDateTimeBR, formatReference, localToday } from '@/lib/utils'
import { FormStatusBadge } from '../monthly-forms/components/FormStatusBadge'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/icons'
import { useSendReminders } from '@/lib/hooks/useReminders'

const describeLink = (linkType: LinkType, project: string | null) => [LINK_TYPE_LABELS[linkType], project].filter(Boolean).join(' · ')

function NotSubmittedBadge({ status }: { status: NotSubmitted['status'] }) {
  return status ? <FormStatusBadge status={status} /> : <Badge tone="neutral">Não iniciada</Badge>
}

export function ReviewQueuePage() {
  const { currentReference, currentDeadline, currentReviewDeadline, toReview, notSubmitted } = useReviewQueue()
  const today = localToday()

  const sendReminders = useSendReminders()
  const [reminderMessage, setReminderMessage] = useState<string | null>(null)

  function cobrar(linkId: string, name: string) {
    sendReminders.mutate(
      {
        reference: currentReference,
        linkIds: [linkId],
      },
      {
        onSuccess: (result) => {
          setReminderMessage(
            result.enviados
              ? `Lembrete enviado para ${name}.`
              : `Não foi necessário enviar um lembrete para ${name}.`,
          )
        },
      },
    )
  }

  return (
    <>
      <PageHeader
        title="Validar fichas"
        subtitle={`Ficha de ${formatReference(currentReference)}: envio até ${formatDateBR(currentDeadline)}, validação até ${formatDateBR(currentReviewDeadline)}.`}
      />

      <div className="mb-6">
        <Alert tone="info" title="Como validar">
          Confira cada ficha com o SigSaúde. Se estiver certa, valide; se não, devolva para correção dizendo o que falta. Fichas validadas
          até o dia 15 liberam as salas na janela seguinte.
        </Alert>
      </div>

      {reminderMessage && (
        <Alert tone="success" title="Cobrança realizada">
          {reminderMessage}
        </Alert>
      )}

      {sendReminders.isError && (
        <Alert tone="error" title="Erro ao enviar lembrete">
          {sendReminders.error.message}
        </Alert>
      )}

      <div className="flex flex-col gap-6">
        <Card title="Para validar" description="Fichas enviadas pelos seus atuantes, da mais antiga para a mais recente.">
          <DataTable
            rowKey={(form) => form.id}
            rows={toReview}
            emptyMessage="Nenhuma ficha esperando validação."
            columns={[
              {
                key: 'practitioner',
                title: 'Atuante',
                render: (form) => (
                  <Link
                    to="/review/forms/$formId"
                    params={{ formId: form.id }}
                    // a área clicável do link se estende pela linha inteira
                    className="font-medium text-slate-900 after:absolute after:inset-0 after:rounded-lg hover:text-sepa-700 hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-sepa-500 dark:text-slate-50 dark:hover:text-sepa-200"
                  >
                    {form.practitionerName}
                  </Link>
                ),
              },
              {
                key: 'reference',
                title: 'Mês',
                render: (form) => <span className="inline-block first-letter:uppercase">{formatReference(form.reference)}</span>,
              },
              { key: 'link', title: 'Vínculo', render: (form) => describeLink(form.linkType, form.project) },
              { key: 'submittedAt', title: 'Enviada em', render: (form) => (form.submittedAt ? formatDateTimeBR(form.submittedAt) : '—') },
              { key: 'sessions', title: 'Sessões', align: 'right', render: (form) => form.sessionCount },
              {
                key: 'reviewDeadline',
                title: 'Validar até',
                render: (form) =>
                  form.reviewDeadline < today ? (
                    <Badge tone="error">{`Venceu em ${formatDateBR(form.reviewDeadline)}`}</Badge>
                  ) : (
                    formatDateBR(form.reviewDeadline)
                  ),
              },
            ]}
          />
        </Card>

        <Card
          title={`Ainda não enviadas · ${formatReference(currentReference)}`}
          description="Atuantes que você supervisiona e ainda não enviaram a ficha do mês, incluindo as devolvidas para correção."
        >
          <DataTable
            rowKey={(item) => item.linkId}
            rows={notSubmitted}
            emptyMessage="Todos os seus atuantes já enviaram a ficha deste mês."
            columns={[
              {
                key: 'practitioner',
                title: 'Atuante',
                render: (item) => <span className="font-medium text-slate-900 dark:text-slate-50">{item.practitionerName}</span>,
              },
              { key: 'link', title: 'Vínculo', render: (item) => describeLink(item.linkType, item.project) },
              { key: 'status', title: 'Situação', render: (item) => <NotSubmittedBadge status={item.status} /> },
              { key: 'sessions', title: 'Sessões no rascunho', align: 'right', render: (item) => (item.status ? item.sessionCount : '—') },
              {
                key: 'actions',
                title: 'Ações',
                align: 'right',
                render: (item) => (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={sendReminders.isPending}
                    onClick={() => cobrar(item.linkId, item.practitionerName)}
                  >
                    <Icon name="notifications_active" size={16} />
                    Cobrar
                  </Button>
                ),
              },
            ]}
          />
        </Card>
      </div>
    </>
  )
}
