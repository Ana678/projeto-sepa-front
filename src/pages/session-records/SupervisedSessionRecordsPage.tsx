import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { SelectMenu } from '@/components/ui/SelectMenu'
import type { SessionRecord, SessionRecordStatus } from '@/lib/api/sessionRecords'
import { useProfile } from '@/lib/hooks/useProfile'
import { useSupervisedSessionRecords } from '@/lib/hooks/useSessionRecords'
import { MODALITY_LABELS } from '@/lib/monthlyFormLabels'
import { lastSupervisorComment, SUPERVISOR_ORDER, sortRecords } from '@/lib/sessionRecordLabels'
import { formatDateBR } from '@/lib/utils'
import { ConfidentialNotice } from './components/RecordHistory'
import { ReviewSessionRecordModal } from './components/ReviewSessionRecordModal'
import { SessionRecordStatusBadge } from './components/SessionRecordStatusBadge'

type Filter = 'all' | Exclude<SessionRecordStatus, 'draft'>

/** Supervisor: prontuários enviados pelos seus supervisionados. Rascunhos não chegam aqui. */
export function SupervisedSessionRecordsPage() {
  const { person } = useProfile()
  const records = useSupervisedSessionRecords()
  const [filter, setFilter] = useState<Filter>('awaitingSupervisor')
  const [openId, setOpenId] = useState<string | null>(null)
  /** Busca na lista atualizada: depois de validar/devolver o modal some, mas a lista já vem nova. */
  const open = records.find((record) => record.id === openId) ?? null

  const count = (status: SessionRecordStatus) => records.filter((record) => record.status === status).length
  const returned = count('returned')
  const rows = sortRecords(filter === 'all' ? records : records.filter((record) => record.status === filter), SUPERVISOR_ORDER)
  const wasResubmitted = (record: SessionRecord) =>
    record.status === 'awaitingSupervisor' && record.events.some((event) => event.action === 'resubmitted')

  return (
    <>
      <PageHeader
        title="Prontuários"
        subtitle={`${person.name} · ${count('awaitingSupervisor')} para conferir · ${returned} ${returned === 1 ? 'devolvido' : 'devolvidos'} aguardando correção`}
      />
      <div className="mb-5">
        <ConfidentialNotice />
      </div>

      <Card
        title="Prontuários dos supervisionados"
        actions={
          <SelectMenu
            ariaLabel="Filtrar por situação"
            size="sm"
            className="w-60"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'awaitingSupervisor', label: `Para conferir (${count('awaitingSupervisor')})`, tone: 'info' },
              { value: 'returned', label: `Devolvidos (${returned})`, description: 'Aguardando correção de quem atendeu', tone: 'warning' },
              { value: 'validated', label: `Validados (${count('validated')})`, tone: 'success' },
              { value: 'all', label: `Todos (${records.length})` },
            ]}
          />
        }
      >
        <DataTable
          rowKey={(record) => record.id}
          rows={rows}
          emptyMessage="Nada para conferir agora."
          columns={[
            {
              key: 'practitioner',
              title: 'Atuante',
              render: (record) => (
                <button type="button" onClick={() => setOpenId(record.id)} className="text-left">
                  <span className="block font-medium text-slate-900 hover:text-sepa-700 hover:underline dark:text-slate-50 dark:hover:text-sepa-200">
                    {record.practitionerName}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {record.serviceUserName} · {MODALITY_LABELS[record.modality]}
                  </span>
                </button>
              ),
            },
            { key: 'date', title: 'Sessão', render: (record) => <span className="tabular-nums">{formatDateBR(record.date)}</span> },
            {
              key: 'status',
              title: 'Situação',
              render: (record) => (
                <div className="space-y-1">
                  <SessionRecordStatusBadge status={record.status} />
                  {wasResubmitted(record) && <p className="text-xs text-slate-500 dark:text-slate-400">Corrigido após devolução</p>}
                </div>
              ),
            },
            {
              key: 'comment',
              title: 'Último comentário',
              render: (record) => {
                const comment = lastSupervisorComment(record)
                return comment && <span className="line-clamp-2 text-sm text-slate-600 dark:text-slate-300">“{comment.comment}”</span>
              },
            },
            {
              key: 'action',
              title: '',
              align: 'right',
              render: (record) => (
                <Button
                  size="sm"
                  variant={record.status === 'awaitingSupervisor' ? 'primary' : 'secondary'}
                  onClick={() => setOpenId(record.id)}
                >
                  {record.status === 'awaitingSupervisor' ? 'Conferir' : 'Ver'}
                </Button>
              ),
            },
          ]}
        />
      </Card>

      {open && <ReviewSessionRecordModal key={open.id} record={open} onClose={() => setOpenId(null)} />}
    </>
  )
}
