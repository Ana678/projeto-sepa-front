import type { ReactNode } from 'react'
import { BarChart } from '@/components/charts/BarChart'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { StatTile } from '@/components/ui/StatTile'
import { ACTIVITY_CATEGORY_LABELS } from '@/lib/activityLabels'
import type { LinkType, Modality } from '@/lib/api/monthlyForms'
import type { AttendanceReport, ReportTab } from '@/lib/api/reports'
import { LINK_TYPE_LABELS, MODALITY_LABELS } from '@/lib/monthlyFormLabels'
import { UFRN_LINK_LABELS, UFRN_LINKS } from '@/lib/reportLabels'

interface Props {
  tab: Exclude<ReportTab, 'supervisions'>
  report: AttendanceReport
  modality?: Modality
}

const numberFormat = new Intl.NumberFormat('pt-BR')

function Chart({ data, unit, empty }: { data: { label: string; value: number }[]; unit: string; empty: string }) {
  return data.some((item) => item.value > 0) ? (
    <BarChart data={data} unit={unit} showPercent />
  ) : (
    <p className="py-4 text-center text-sm text-slate-500 dark:text-slate-400">{empty}</p>
  )
}

function ChartCard({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <Card title={title} description={description}>
      {children}
    </Card>
  )
}

export function AttendanceReportView({ tab, report, modality }: Props) {
  const { attendance, activities } = report
  const ufrnColumns = UFRN_LINKS.filter((link) => attendance.byModality.some((row) => row.usersByUfrnLink[link]))
  const inSeveral = attendance.usersByModalityCount.filter((item) => item.modalities > 1).reduce((sum, item) => sum + item.users, 0)

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label="Usuários atendidos" value={numberFormat.format(attendance.uniqueUsers)} detail="Sem duplicidade, pelo CPF" />
        <StatTile label="Atendimentos" value={numberFormat.format(attendance.sessions)} detail="Sessões nas fichas validadas" />
        <StatTile label="Em 2 ou mais modalidades" value={numberFormat.format(inSeveral)} detail="Usuários no período" />
      </div>

      <Card title="Atendimentos por modalidade" description="Usuários sem duplicidade e sessões, com o vínculo do usuário com a UFRN.">
        <DataTable
          pageSize={false}
          mobileLayout="table"
          rowKey={(row) => row.modality}
          rows={attendance.byModality}
          emptyMessage="Nenhum atendimento validado no período."
          columns={[
            { key: 'modality', title: 'Modalidade', render: (row) => MODALITY_LABELS[row.modality] },
            { key: 'users', title: 'Usuários', align: 'right', render: (row) => numberFormat.format(row.users) },
            { key: 'sessions', title: 'Atendimentos', align: 'right', render: (row) => numberFormat.format(row.sessions) },
            ...ufrnColumns.map((link) => ({
              key: link,
              title: UFRN_LINK_LABELS[link],
              align: 'right' as const,
              render: (row: (typeof attendance.byModality)[number]) => numberFormat.format(row.usersByUfrnLink[link] ?? 0),
            })),
          ]}
        />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Usuários por número de modalidades"
          description={modality ? `Quem foi atendido em ${MODALITY_LABELS[modality]}, contando todas as suas modalidades.` : undefined}
        >
          <Chart
            unit="usuários"
            empty="Nenhum usuário no período."
            data={attendance.usersByModalityCount.map((item) => ({
              label: item.modalities >= 3 ? '3 ou mais' : item.modalities === 1 ? '1 modalidade' : '2 modalidades',
              value: item.users,
            }))}
          />
        </ChartCard>
        <ChartCard title="Usuários por vínculo com a UFRN">
          <Chart
            unit="usuários"
            empty="Nenhum usuário no período."
            data={UFRN_LINKS.map((link) => ({ label: UFRN_LINK_LABELS[link], value: attendance.usersByUfrnLink[link] ?? 0 }))}
          />
        </ChartCard>
        <ChartCard title="Alunos atendidos por curso">
          <Chart
            unit="alunos"
            empty="Nenhum aluno da UFRN atendido no período."
            data={attendance.studentsByCourse.map((row) => ({ label: row.course, value: row.users }))}
          />
        </ChartCard>
        <ChartCard title="Atendimentos por vínculo de quem atendeu">
          <Chart
            unit="atendimentos"
            empty="Nenhum atendimento validado no período."
            data={(Object.keys(LINK_TYPE_LABELS) as LinkType[]).map((link) => ({
              label: LINK_TYPE_LABELS[link],
              value: attendance.sessionsByPractitionerLink[link] ?? 0,
            }))}
          />
        </ChartCard>
      </div>

      <Card
        title={tab === 'management' ? 'Atividades coletivas no SEPA' : 'Ações fora do SEPA'}
        description="Do registro de atividades coletivas, por categoria. Supervisões ficam no relatório próprio."
      >
        <DataTable
          pageSize={false}
          mobileLayout="table"
          rowKey={(row) => row.category}
          rows={activities}
          emptyMessage="Nenhuma atividade registrada no período."
          columns={[
            { key: 'category', title: 'Categoria', render: (row) => ACTIVITY_CATEGORY_LABELS[row.category] },
            { key: 'activities', title: 'Atividades', align: 'right', render: (row) => numberFormat.format(row.activities) },
            { key: 'participations', title: 'Participações', align: 'right', render: (row) => numberFormat.format(row.participations) },
          ]}
        />
      </Card>
    </div>
  )
}
