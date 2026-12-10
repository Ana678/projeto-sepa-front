import { createFileRoute } from '@tanstack/react-router'
import { supervisedSessionRecordsQuery } from '@/lib/hooks/useSessionRecords'
import { SupervisedSessionRecordsPage } from '@/pages/session-records/SupervisedSessionRecordsPage'

export const Route = createFileRoute('/_app/review/session-records')({
  loader: ({ context }) => context.queryClient.ensureQueryData(supervisedSessionRecordsQuery()),
  component: SupervisedSessionRecordsPage,
})
