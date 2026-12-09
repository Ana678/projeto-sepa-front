import { createFileRoute } from '@tanstack/react-router'
import { clearancesQuery } from '@/lib/hooks/useClearance'
import { ReceptionKeysPage } from '@/pages/reception/ReceptionKeysPage'

export const Route = createFileRoute('/_app/reception/keys')({
  loader: ({ context }) => context.queryClient.ensureQueryData(clearancesQuery()),
  component: ReceptionKeysPage,
})
