import { createFileRoute } from '@tanstack/react-router'
import type { Modality } from '@/lib/api/monthlyForms'
import type { ReportFilters, ReportTab } from '@/lib/api/reports'
import { interactionsReportQuery, managementReportQuery, supervisionsReportQuery } from '@/lib/hooks/useReports'
import { MODALITIES } from '@/lib/monthlyFormLabels'
import { localToday } from '@/lib/utils'
import { ReportsPage } from '@/pages/reports/ReportsPage'

interface ReportsSearch {
  tab?: ReportTab
  start?: string
  end?: string
  modality?: Modality
}

const TABS: ReportTab[] = ['management', 'interactions', 'supervisions']
const isDate = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)

/** Sem período na URL: do começo do ano até hoje. */
function resolve(search: ReportsSearch): { tab: ReportTab; filters: ReportFilters } {
  const today = localToday()
  return {
    tab: search.tab ?? 'management',
    filters: { start: search.start ?? `${today.slice(0, 4)}-01-01`, end: search.end ?? today, modality: search.modality },
  }
}

export const Route = createFileRoute('/_app/reports')({
  validateSearch: (search: Record<string, unknown>): ReportsSearch => ({
    tab: TABS.includes(search.tab as ReportTab) ? (search.tab as ReportTab) : undefined,
    start: isDate(search.start) ? search.start : undefined,
    end: isDate(search.end) ? search.end : undefined,
    modality: MODALITIES.includes(search.modality as Modality) ? (search.modality as Modality) : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ context, deps }) => {
    const { tab, filters } = resolve(deps)
    if (tab === 'supervisions') await context.queryClient.ensureQueryData(supervisionsReportQuery(filters))
    else if (tab === 'interactions') await context.queryClient.ensureQueryData(interactionsReportQuery(filters))
    else await context.queryClient.ensureQueryData(managementReportQuery(filters))
  },
  component: ReportsRoute,
})

function ReportsRoute() {
  const navigate = Route.useNavigate()
  const { tab, filters } = resolve(Route.useSearch())
  return (
    <ReportsPage
      tab={tab}
      filters={filters}
      onChange={(patch) => navigate({ search: (previous) => ({ ...previous, ...patch }), replace: true })}
    />
  )
}
