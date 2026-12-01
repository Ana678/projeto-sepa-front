import { createFileRoute } from '@tanstack/react-router'
import { ComingSoonPage } from '@/pages/coming-soon/ComingSoonPage'

export const Route = createFileRoute('/_app/registry/dashboard')({
  component: () => <ComingSoonPage title="Painel do mês" description="Quem enviou a ficha do mês, quem está pendente e quem cobrar." />,
})
