import { createFileRoute } from '@tanstack/react-router'
import { ComingSoonPage } from '@/pages/coming-soon/ComingSoonPage'

export const Route = createFileRoute('/_app/registry/clearance')({
  component: () => <ComingSoonPage title="Nada Consta" description="Histórico do discente em todos os anos em que atuou no SEPA." />,
})
