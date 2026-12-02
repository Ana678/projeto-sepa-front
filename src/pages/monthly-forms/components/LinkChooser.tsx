import { Link } from '@tanstack/react-router'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import type { PractitionerLink } from '@/lib/api/monthlyForms'
import { linkLabel } from '@/lib/monthlyFormLabels'
import { formatDateBR, formatDateTimeBR, formatReference } from '@/lib/utils'
import { formActionLabel, isFormOpen, primaryLinkClass } from '../currentForm'
import { FormStatusBadge } from './FormStatusBadge'

interface Props {
  /** Só os vínculos ativos no mês. */
  links: PractitionerLink[]
  reference: string
  deadline: string
}

/** Um cartão por vínculo ativo, para quem tem duplo vínculo escolher de qual é a ficha. */
export function LinkChooser({ links, reference, deadline }: Props) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {links.map((link) => (
        <LinkCard key={link.id} link={link} reference={reference} deadline={deadline} />
      ))}
    </div>
  )
}

function LinkCard({ link, reference, deadline }: { link: PractitionerLink; reference: string; deadline: string }) {
  const form = link.currentForm
  return (
    <Card title={linkLabel(link)} description={link.supervisorName ? `Supervisão: ${link.supervisorName}` : 'Sem supervisor cadastrado'}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
          <div className="flex flex-wrap items-center gap-2">
            <span className="first-letter:uppercase">Ficha de {formatReference(reference)}</span>
            {form ? <FormStatusBadge status={form.status} /> : <Badge tone="neutral">Não iniciada</Badge>}
          </div>
          {isFormOpen(form) ? (
            <p>
              Prazo de envio: <strong className="font-semibold">{formatDateBR(deadline)}</strong>
            </p>
          ) : (
            form?.submittedAt && <p>Enviada em {formatDateTimeBR(form.submittedAt)}</p>
          )}
        </div>
        <Link to="/monthly-forms/new" search={{ link: link.id, reference }} className={primaryLinkClass}>
          {formActionLabel(form)} ficha
        </Link>
      </div>
    </Card>
  )
}
