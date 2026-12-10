import { createFileRoute } from '@tanstack/react-router'
import { studentsQuery } from '@/lib/hooks/useClearanceCertificate'
import { ClearanceCertificatePage } from '@/pages/registry/clearance-certificate/ClearanceCertificatePage'

interface ClearanceSearch {
  student?: string
}

export const Route = createFileRoute('/_app/registry/clearance')({
  validateSearch: (search: Record<string, unknown>): ClearanceSearch => ({
    student: typeof search.student === 'string' ? search.student : undefined,
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(studentsQuery()),
  component: function ClearanceRoute() {
    const { student } = Route.useSearch()
    return <ClearanceCertificatePage selectedId={student} />
  },
})
