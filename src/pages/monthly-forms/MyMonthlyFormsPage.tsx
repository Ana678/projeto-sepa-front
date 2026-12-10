import { Link } from '@tanstack/react-router'
import { Alert } from '@/components/ui/Alert'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { type Todo, TodoList, todoActionClass } from '@/components/ui/TodoList'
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
  const { currentReference, currentDeadline, links, history, missing } = useMyMonthlyForms()
  const activeLinks = links.filter((link) => link.active)
  const dualLink = activeLinks.length > 1
  // com um vínculo só a tela é a de sempre: o vínculo vai no subtítulo e o botão no cabeçalho
  const singleLink = activeLinks.length === 1 ? activeLinks[0] : null
  const current = singleLink?.currentForm ?? null
  const returned = history.filter((form) => form.status === 'returned')
  // meses que já passaram e a ficha nem foi enviada: sem ficha nenhuma ou parada no rascunho
  const late = [
    ...missing.map((form) => ({ linkId: form.linkId, reference: form.reference, started: false })),
    ...history
      .filter((form) => form.status === 'draft' && form.reference < currentReference)
      .map((form) => ({ linkId: form.linkId, reference: form.reference, started: true })),
  ].sort((a, b) => a.reference.localeCompare(b.reference))
  // vínculo encerrado ainda dá nome às fichas antigas, então a coluna aparece se já houve mais de um
  const showLinkColumn = links.length > 1
  const nameOf = (linkId: string) => {
    const link = links.find((candidate) => candidate.id === linkId)
    return showLinkColumn && link ? ` (${linkLabel(link)})` : ''
  }

  // pendências numa lista só, da mais urgente para a menos: atrasadas, devolvidas, a do mês
  const todos: Todo[] = [
    ...late.map(
      (form): Todo => ({
        key: `late-${form.linkId}-${form.reference}`,
        icon: 'event_busy',
        tone: 'error',
        title: `Ficha de ${formatReference(form.reference)} atrasada${nameOf(form.linkId)}`,
        detail: `${form.started ? 'Em rascunho' : 'Ainda não iniciada'} · o prazo já passou, mas ainda dá para enviar`,
        action: (
          <Link to="/monthly-forms/new" search={{ link: form.linkId, reference: form.reference }} className={todoActionClass}>
            {form.started ? 'Continuar' : 'Preencher'}
          </Link>
        ),
      }),
    ),
    ...returned.map(
      (form): Todo => ({
        key: `returned-${form.id}`,
        icon: 'undo',
        tone: 'warning',
        title: `Corrigir a ficha de ${formatReference(form.reference)}${nameOf(form.linkId)}`,
        detail: form.returnReason ? `O supervisor pediu: “${form.returnReason}”` : 'O supervisor devolveu para correção.',
        action: (
          <Link to="/monthly-forms/new" search={{ link: form.linkId, reference: form.reference }} className={todoActionClass}>
            Corrigir
          </Link>
        ),
      }),
    ),
    ...(singleLink && isFormOpen(current) && current?.status !== 'returned'
      ? [
          {
            key: 'current',
            icon: 'edit_square',
            tone: 'info',
            title: `Enviar a ficha de ${formatReference(currentReference)}`,
            detail: `${current ? `Em rascunho, com ${current.sessionCount === 1 ? '1 sessão' : `${current.sessionCount} sessões`}` : 'Ainda não iniciada'} · envio até ${formatDateBR(currentDeadline)}`,
            action: (
              <Link to="/monthly-forms/new" search={{ link: singleLink.id, reference: currentReference }} className={todoActionClass}>
                {formActionLabel(current)}
              </Link>
            ),
          } satisfies Todo,
        ]
      : []),
  ]

  const labelOf = (form: FormSummary) => {
    const link = links.find((candidate) => candidate.id === form.linkId)
    return link ? linkLabel(link) : '—'
  }

  return (
    <>
      <PageHeader
        title={`Olá, ${firstName(person.name)}`}
        subtitle={
          singleLink
            ? linkDescription(singleLink)
            : dualLink
              ? `${activeLinks.length} vínculos ativos: uma ficha para cada, e cada uma vai para o supervisor do vínculo.`
              : undefined
        }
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

      {(singleLink || todos.length > 0) && (
        <div className="mb-6">
          <TodoList
            todos={todos}
            doneMessage={
              current?.status === 'validated'
                ? `Nada pendente: a ficha de ${formatReference(currentReference)} já foi validada.`
                : current?.submittedAt
                  ? `Nada pendente: a ficha de ${formatReference(currentReference)} foi enviada em ${formatDateTimeBR(current.submittedAt)} e está com o supervisor.`
                  : 'Nada pendente.'
            }
          />
        </div>
      )}

      {dualLink && (
        <div className="mb-6">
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
