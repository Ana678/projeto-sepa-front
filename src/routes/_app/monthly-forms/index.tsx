import { createFileRoute } from '@tanstack/react-router'
import { ComingSoonPage } from '@/pages/coming-soon/ComingSoonPage'

export const Route = createFileRoute('/_app/monthly-forms/')({
  component: () => <ComingSoonPage title="Minhas fichas" description="Fichas mensais enviadas e o histórico de cada mês." />,
})
