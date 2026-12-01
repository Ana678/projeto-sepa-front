import { createFileRoute } from '@tanstack/react-router'
import { ComingSoonPage } from '@/pages/coming-soon/ComingSoonPage'

export const Route = createFileRoute('/_app/registry/service-users')({
  component: () => (
    <ComingSoonPage title="Usuários e casos" description="Usuários atendidos, desfechos e o limite de um ano de atendimento." />
  ),
})
