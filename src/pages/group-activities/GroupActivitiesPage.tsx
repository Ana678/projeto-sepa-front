import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { DateField } from '@/components/ui/DateField'
import { Label } from '@/components/ui/Field'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatTile } from '@/components/ui/StatTile'
import { ACTIVITY_CATEGORY_LABELS } from '@/lib/activityLabels'
import type { Activity, ActivityPeriod } from '@/lib/api/activities'
import { useActivities, useActivityOptions, useCreateActivity } from '@/lib/hooks/useActivities'
import { useToast } from '@/lib/hooks/useToast'
import { formatDateBR } from '@/lib/utils'
import { ActivityModal } from './components/ActivityModal'

interface Props {
  period: ActivityPeriod
  onPeriodChange: (patch: Partial<ActivityPeriod>) => void
}

const muted = 'text-xs text-slate-500 dark:text-slate-400'

function TitleCell({ activity }: { activity: Activity }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="font-medium text-slate-900 dark:text-slate-50">{activity.title}</span>
      {activity.project && (
        <span className={muted}>
          {activity.project.name}
          {activity.project.own && ' · projeto próprio'}
        </span>
      )}
    </div>
  )
}

function ParticipationsCell({ activity }: { activity: Activity }) {
  if (!activity.supervisor) return activity.participations
  return (
    <div className="flex flex-col gap-0.5">
      <span>
        {activity.participations} {activity.participations === 1 ? 'presente' : 'presentes'}
      </span>
      <span className={muted}>{activity.attendees.map((attendee) => attendee.name).join(', ')}</span>
    </div>
  )
}

export function GroupActivitiesPage({ period, onPeriodChange }: Props) {
  const activities = useActivities(period)
  const options = useActivityOptions()
  const create = useCreateActivity()
  const showToast = useToast()
  const [registering, setRegistering] = useState(false)

  const supervisions = activities.filter((activity) => activity.category === 'supervision')
  const outsideSepa = activities.filter((activity) => !activity.atSepa)
  const participations = activities.reduce((total, activity) => total + activity.participations, 0)

  return (
    <>
      <PageHeader
        title="Atividades coletivas"
        subtitle="Grupos, oficinas, palestras, eventos e supervisões, com a participação de cada um. Alimentam os relatórios."
        actions={<Button onClick={() => setRegistering(true)}>Registrar atividade</Button>}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Atividades" value={activities.length} detail="No período escolhido" />
        <StatTile label="Participações" value={participations} detail="Somando todas as atividades" />
        <StatTile label="Supervisões" value={supervisions.length} detail="Encontros com presentes registrados" />
        <StatTile label="Fora do SEPA" value={outsideSepa.length} detail="Escolas, eventos e outros espaços" />
      </div>

      <Card title="Atividades registradas" description="Das mais recentes para as mais antigas.">
        <div className="mb-4 grid max-w-md gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="activities-start">De</Label>
            <DateField id="activities-start" value={period.start} max={period.end} onChange={(start) => onPeriodChange({ start })} />
          </div>
          <div>
            <Label htmlFor="activities-end">Até</Label>
            <DateField id="activities-end" value={period.end} min={period.start} onChange={(end) => onPeriodChange({ end })} />
          </div>
        </div>

        <DataTable
          rows={activities}
          rowKey={(activity) => activity.id}
          emptyMessage="Nenhuma atividade registrada no período."
          columns={[
            { key: 'date', title: 'Data', render: (activity) => formatDateBR(activity.date) },
            { key: 'title', title: 'Atividade', render: (activity) => <TitleCell activity={activity} /> },
            {
              key: 'category',
              title: 'Categoria',
              render: (activity) => (
                <div className="flex flex-col items-start gap-0.5">
                  <Badge tone={activity.category === 'supervision' ? 'info' : 'neutral'}>
                    {ACTIVITY_CATEGORY_LABELS[activity.category]}
                  </Badge>
                  {activity.supervisor && <span className={muted}>{activity.supervisor.name}</span>}
                </div>
              ),
            },
            { key: 'place', title: 'Local', render: (activity) => (activity.atSepa ? 'No SEPA' : activity.location) },
            { key: 'participations', title: 'Participações', render: (activity) => <ParticipationsCell activity={activity} /> },
          ]}
        />
      </Card>

      <ActivityModal
        key={String(registering)}
        open={registering}
        options={options}
        isSubmitting={create.isPending}
        onClose={() => setRegistering(false)}
        onConfirm={(input) =>
          create.mutate(input, {
            onSuccess: (activity) => {
              setRegistering(false)
              showToast(`"${activity.title}" registrada em ${formatDateBR(activity.date)}.`)
            },
            onError: (error) => showToast(error instanceof Error ? error.message : 'Não foi possível registrar. Tente de novo.'),
          })
        }
      />
    </>
  )
}
