import { createFileRoute } from '@tanstack/react-router'
import { serviceUserCasesQuery } from '@/lib/hooks/useServiceUserCases'
import { ServiceUsersPage } from '@/pages/service-users/ServiceUsersPage'

export const Route = createFileRoute('/_app/registry/service-users')({
  loader: ({ context }) => context.queryClient.ensureQueryData(serviceUserCasesQuery()),
  component: ServiceUsersPage,
})
