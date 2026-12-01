import { createFileRoute } from '@tanstack/react-router'
import { ComingSoonPage } from '@/pages/coming-soon/ComingSoonPage'

export const Route = createFileRoute('/_app/monthly-forms/new')({
  component: () => <ComingSoonPage title="Preencher ficha do mês" description="Registro das sessões do mês, enviado ao supervisor." />,
})
