import { createFileRoute } from '@tanstack/react-router'
import { ComingSoonPage } from '@/pages/coming-soon/ComingSoonPage'

export const Route = createFileRoute('/_app/session-records')({
  component: () => (
    <ComingSoonPage title="Meus prontuários" description="Prontuário de cada sessão, enviado ao supervisor para validação." />
  ),
})
