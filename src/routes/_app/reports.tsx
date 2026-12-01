import { createFileRoute } from '@tanstack/react-router'
import { ComingSoonPage } from '@/pages/coming-soon/ComingSoonPage'

export const Route = createFileRoute('/_app/reports')({
  component: () => <ComingSoonPage title="Relatórios" description="Relatórios de gestão, interações e supervisões." />,
})
