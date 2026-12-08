import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import type { SupervisionsReport } from '@/lib/api/reports'
import { formatReference } from '@/lib/utils'

const numberFormat = new Intl.NumberFormat('pt-BR')

export function SupervisionsReportView({ report }: { report: SupervisionsReport }) {
  return (
    <Card title="Supervisões por supervisor e mês" description="Do registro de atividades coletivas.">
      <DataTable
        mobileLayout="table"
        rowKey={(row) => `${row.supervisorName}-${row.reference}`}
        rows={report.rows}
        emptyMessage="Nenhuma supervisão registrada no período."
        columns={[
          { key: 'supervisor', title: 'Supervisor', render: (row) => row.supervisorName },
          {
            key: 'reference',
            title: 'Mês',
            render: (row) => <span className="inline-block first-letter:uppercase">{formatReference(row.reference)}</span>,
          },
          { key: 'meetings', title: 'Encontros', align: 'right', render: (row) => numberFormat.format(row.meetings) },
          { key: 'participations', title: 'Participações', align: 'right', render: (row) => numberFormat.format(row.participations) },
        ]}
      />
    </Card>
  )
}
