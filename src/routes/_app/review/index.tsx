import { createFileRoute } from '@tanstack/react-router'
import { ComingSoonPage } from '@/pages/coming-soon/ComingSoonPage'

export const Route = createFileRoute('/_app/review/')({
  component: () => <ComingSoonPage title="Validar fichas" description="Fichas dos seus atuantes aguardando validação ou devolução." />,
})
