import { createFileRoute } from '@tanstack/react-router'
import { ComingSoonPage } from '@/pages/coming-soon/ComingSoonPage'

export const Route = createFileRoute('/_app/reception/keys')({
  component: () => <ComingSoonPage title="Liberação de chaves" description="Quem pode retirar chave de sala nesta janela." />,
})
