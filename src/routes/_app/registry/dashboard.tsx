import { createFileRoute } from '@tanstack/react-router'
import { RegistryDashboardPage } from '@/pages/registry/RegistryDashboardPage'

export const Route = createFileRoute('/_app/registry/dashboard')({
  component: RegistryDashboardPage,
})
