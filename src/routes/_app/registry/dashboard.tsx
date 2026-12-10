import { createFileRoute } from '@tanstack/react-router'
import { RegistryDashboardPage } from '@/pages/registry/RegistryDashboardPage'

interface DashboardSearch {
  /** Mês (aaaa-mm) que o painel abre; sem ele, o mês atual. */
  month?: string
}

export const Route = createFileRoute('/_app/registry/dashboard')({
  validateSearch: (search: Record<string, unknown>): DashboardSearch => ({
    month: typeof search.month === 'string' && /^\d{4}-\d{2}$/.test(search.month) ? search.month : undefined,
  }),
  component: function DashboardRoute() {
    const { month } = Route.useSearch()
    return <RegistryDashboardPage key={month} initialMonth={month} />
  },
})
