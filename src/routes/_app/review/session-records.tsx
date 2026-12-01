import { createFileRoute } from '@tanstack/react-router'
import { ComingSoonPage } from '@/pages/coming-soon/ComingSoonPage'

export const Route = createFileRoute('/_app/review/session-records')({
  component: () => <ComingSoonPage title="Prontuários" description="Prontuários enviados pelos seus atuantes para conferir." />,
})
