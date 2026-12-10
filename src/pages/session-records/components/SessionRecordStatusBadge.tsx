import { Badge } from '@/components/ui/Badge'
import type { SessionRecordStatus } from '@/lib/api/sessionRecords'
import { SESSION_RECORD_STATUS_BADGES } from '@/lib/sessionRecordLabels'

export function SessionRecordStatusBadge({ status }: { status: SessionRecordStatus }) {
  const badge = SESSION_RECORD_STATUS_BADGES[status]
  return <Badge tone={badge.tone}>{badge.label}</Badge>
}
