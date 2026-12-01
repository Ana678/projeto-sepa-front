import { createFileRoute } from '@tanstack/react-router'
import { ComingSoonPage } from '@/pages/coming-soon/ComingSoonPage'

export const Route = createFileRoute('/_app/registry/group-activities')({
  component: () => (
    <ComingSoonPage title="Atividades coletivas" description="Grupos, oficinas, palestras e eventos com a participação de cada um." />
  ),
})
