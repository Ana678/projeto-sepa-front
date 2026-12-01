import { Badge } from '@/components/ui/Badge'
import type { MonthlyFormStatus } from '@/lib/api/monthlyForms'
import { FORM_STATUS_BADGES } from '@/lib/monthlyFormLabels'

export function FormStatusBadge({ status }: { status: MonthlyFormStatus }) {
  const badge = FORM_STATUS_BADGES[status]
  return <Badge tone={badge.tone}>{badge.label}</Badge>
}
