import { Link } from '@tanstack/react-router'
import { Alert } from '@/components/ui/Alert'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { useMyMonthlyForms } from '@/lib/hooks/useMonthlyForms'
import { useProfile } from '@/lib/hooks/useProfile'
import { LINK_TYPE_LABELS } from '@/lib/monthlyFormLabels'
import { firstName, formatDateBR, formatDateTimeBR, formatReference } from '@/lib/utils'
import { FormStatusBadge } from './components/FormStatusBadge'

const primaryLink = 'rounded-lg bg-sepa-600 px-4 py-2 text-sm font-medium text-white hover:bg-sepa-700'

export function MyMonthlyFormsPage() {
  const { person } = useProfile()
  const { currentReference, currentDeadline, links, history } = useMyMonthlyForms()
  const link = links[0]
  const current = link?.currentForm ?? null
  const returned = history.filter((form) => form.status === 'returned')
  const currentIsOpen = !current || current.status === 'draft' || current.status === 'returned'

  const subtitle = link
    ? [LINK_TYPE_LABELS[link.type], link.project, link.supervisorName && `Supervisão: ${link.supervisorName}`].filter(Boolean).join(' · ')
    : undefined

  return (
    <>
      <PageHeader
        title={`Olá, ${firstName(person.name)}`}
        subtitle={subtitle}
        actions={
          link && (
            <Link to="/monthly-forms/new" search={{ link: link.id, reference: currentReference }} className={primaryLink}>
              {current ? (currentIsOpen ? 'Continuar' : 'Ver') : 'Preencher'} ficha de {formatReference(currentReference)}
            </Link>
          )
        }
      />

      {!link && (
        <div className="mb-6">
          <Alert tone="warning" title="Nenhum vínculo cadastrado">
            Para preencher fichas, você precisa de um vínculo ativo (estágio ou extensão). Procure o Setor de Registro.
          </Alert>
        </div>
      )}

      {returned.length > 0 && (
        <div className="mb-4">
          <Alert
            tone="warning"
            title={returned.length === 1 ? 'Ficha devolvida para correção' : `${returned.length} fichas devolvidas para correção`}
          >
            {returned.map((form) => formatReference(form.reference)).join(', ')}: o supervisor pediu correção. Abra a ficha, corrija e envie
            de novo.
          </Alert>
        </div>
      )}

      {link && (
        <div className="mb-6">
          {currentIsOpen ? (
            <Alert tone="info" title={`Ficha de ${formatReference(currentReference)} ${current ? 'em rascunho' : 'ainda não iniciada'}`}>
              Prazo de envio: <strong>{formatDateBR(currentDeadline)}</strong>.
            </Alert>
          ) : (
            <Alert tone="success" title={`Ficha de ${formatReference(currentReference)} enviada`}>
              {current?.submittedAt && `Enviada em ${formatDateTimeBR(current.submittedAt)}. `}Agora é com o supervisor.
            </Alert>
          )}
        </div>
      )}

      <Card
        title="Histórico de fichas"
        description="Cada ficha passa por: rascunho → aguardando supervisor → validada (ou devolvida para correção)."
      >
        <DataTable
          rowKey={(form) => form.id}
          rows={history}
          emptyMessage="Nenhuma ficha ainda."
          columns={[
            {
              key: 'reference',
              title: 'Mês',
              render: (form) => (
                <Link
                  to="/monthly-forms/new"
                  search={{ link: form.linkId, reference: form.reference }}
                  className="font-medium text-slate-900 first-letter:uppercase hover:text-sepa-700 hover:underline dark:text-slate-50 dark:hover:text-sepa-200"
                >
                  {formatReference(form.reference)}
                </Link>
              ),
            },
            { key: 'status', title: 'Situação', render: (form) => <FormStatusBadge status={form.status} /> },
            { key: 'submittedAt', title: 'Enviada em', render: (form) => (form.submittedAt ? formatDateTimeBR(form.submittedAt) : '—') },
            { key: 'sessions', title: 'Sessões', align: 'right', render: (form) => form.sessionCount },
            {
              key: 'returnReason',
              title: 'Observação do supervisor',
              render: (form) => <span className="text-slate-600 dark:text-slate-300">{form.returnReason ?? '—'}</span>,
            },
          ]}
        />
      </Card>
    </>
  )
}
