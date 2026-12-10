import { createFileRoute } from '@tanstack/react-router'
import { mySessionRecordsQuery } from '@/lib/hooks/useSessionRecords'
import { MySessionRecordsPage } from '@/pages/session-records/MySessionRecordsPage'

export const Route = createFileRoute('/_app/session-records')({
  loader: ({ context }) => context.queryClient.ensureQueryData(mySessionRecordsQuery()),
  component: MySessionRecordsPage,
})
