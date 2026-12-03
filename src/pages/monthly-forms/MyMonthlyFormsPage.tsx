import { Link } from '@tanstack/react-router'
import { Alert } from '@/components/ui/Alert'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import type { FormSummary } from '@/lib/api/monthlyForms'
import { useMyMonthlyForms } from '@/lib/hooks/useMonthlyForms'
import { useProfile } from '@/lib/hooks/useProfile'
import { linkDescription, linkLabel } from '@/lib/monthlyFormLabels'
import { firstName, formatDateBR, formatDateTimeBR, formatReference } from '@/lib/utils'
import { FormStatusBadge } from './components/FormStatusBadge'
import { LinkChooser } from './components/LinkChooser'
import { formActionLabel, isFormOpen, primaryLinkClass } from './currentForm'

export function MyMonthlyFormsPage() {
  const { person } = useProfile()
  const { currentReference, currentDeadline, links, history } = useMyMonthlyForms()
  const activeLinks = links.filter((link) => link.active)
  const dualLink = activeLinks.length > 1
  // com um vínculo só a tela é a de sempre: o vínculo vai no subtítulo e o botão no cabeçalho
  const singleLink = activeLinks.length === 1 ? activeLinks[0] : null
  const current = singleLink?.currentForm ?? null
  const returned = history.filter((form) => form.status === 'returned')
  // vínculo encerrado ainda dá nome às fichas antigas, então a coluna aparece se já houve mais de um
  const showLinkColumn = links.length > 1
  const labelOf = (form: FormSummary) => {
    const link = links.find((candidate) => candidate.id === form.linkId)
    return link ? linkLabel(link) : '—'
  }

  return (
    <>
      <PageHeader
        title={`Olá, ${firstName(person.name)}`}
        subtitle={singleLink ? linkDescription(singleLink) : dualLink ? `${activeLinks.length} vínculos ativos` : undefined}
        actions={
          singleLink && (
            <Link to="/monthly-forms/new" search={{ link: singleLink.id, reference: currentReference }} className={primaryLinkClass}>
              {formActionLabel(current)} ficha de {formatReference(currentReference)}
            </Link>
          )
        }
      />

      {activeLinks.length === 0 && (
        <div className="mb-6">
          <Alert tone="warning" title="Nenhum vínculo ativo">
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
            {returned.map((form) => formatReference(form.reference) + (showLinkColumn ? ` (${labelOf(form)})` : '')).join(', ')}: o
            supervisor pediu correção. Abra a ficha, corrija e envie de novo.
          </Alert>
        </div>
      )}

      {singleLink && (
        <div className="mb-6">
          {isFormOpen(current) ? (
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

      {dualLink && (
        <div className="mb-6 space-y-4">
          <Alert tone="info" title={`Você tem ${activeLinks.length} vínculos: envie uma ficha para cada um`}>
            Cada ficha vai para o supervisor do vínculo. Uma pendência em qualquer uma delas suspende o uso das salas em todos os seus
            vínculos.
          </Alert>
          <LinkChooser links={activeLinks} reference={currentReference} deadline={currentDeadline} />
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
            ...(showLinkColumn
              ? [
                  {
                    key: 'link',
                    title: 'Vínculo',
                    render: (form: FormSummary) => <span className="text-slate-600 dark:text-slate-300">{labelOf(form)}</span>,
                  },
                ]
              : []),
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
