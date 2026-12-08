import { useSuspenseQuery } from '@tanstack/react-query'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import type { ReportFilters as Filters, ReportTab } from '@/lib/api/reports'
import { interactionsReportQuery, managementReportQuery, supervisionsReportQuery } from '@/lib/hooks/useReports'
import { REPORT_TABS } from '@/lib/reportLabels'
import { cn } from '@/lib/utils'
import { AttendanceReportView } from './components/AttendanceReportView'
import { CoverageNotice } from './components/CoverageNotice'
import { ReportFilters } from './components/ReportFilters'
import { SupervisionsReportView } from './components/SupervisionsReportView'

interface Props {
  tab: ReportTab
  filters: Filters
  onChange: (patch: Partial<Filters & { tab: ReportTab }>) => void
}

function AttendanceTab({ tab, filters }: { tab: 'management' | 'interactions'; filters: Filters }) {
  const report = useSuspenseQuery(tab === 'management' ? managementReportQuery(filters) : interactionsReportQuery(filters)).data
  return (
    <>
      <CoverageNotice coverage={report.coverage} />
      <AttendanceReportView tab={tab} report={report} modality={filters.modality} />
    </>
  )
}

function SupervisionsTab({ filters }: { filters: Filters }) {
  const report = useSuspenseQuery(supervisionsReportQuery(filters)).data
  return (
    <>
      <CoverageNotice coverage={report.coverage} />
      <SupervisionsReportView report={report} />
    </>
  )
}

export function ReportsPage({ tab, filters, onChange }: Props) {
  const current = REPORT_TABS.find((item) => item.value === tab) ?? REPORT_TABS[0]

  return (
    <>
      <PageHeader title="Relatórios" subtitle="Números consolidados das fichas validadas e do registro de atividades." />

      <div role="tablist" aria-label="Relatório" className="mb-4 flex gap-1 border-b border-slate-200 dark:border-slate-800">
        {REPORT_TABS.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={item.value === tab}
            onClick={() => onChange({ tab: item.value })}
            className={cn(
              '-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-sepa-500',
              item.value === tab
                ? 'border-sepa-600 text-sepa-700 dark:border-sepa-300 dark:text-sepa-200'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-6" role="tabpanel" aria-label={current.label}>
        <Card title={current.title} description={current.description}>
          <ReportFilters tab={tab} filters={filters} onChange={onChange} />
        </Card>
        {tab === 'supervisions' ? <SupervisionsTab filters={filters} /> : <AttendanceTab tab={tab} filters={filters} />}
      </div>
    </>
  )
}
