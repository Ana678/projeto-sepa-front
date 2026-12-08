import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { Input } from '@/components/ui/Field'
import { PageHeader } from '@/components/ui/PageHeader'
import { SelectMenu } from '@/components/ui/SelectMenu'
import { StatTile } from '@/components/ui/StatTile'
import type { LimitStatus, ServiceUserCase } from '@/lib/api/serviceUsers'
import { useChangeStatus, useExtendService, useServiceUserCases } from '@/lib/hooks/useServiceUserCases'
import { useToast } from '@/lib/hooks/useToast'
import { MODALITY_LABELS } from '@/lib/monthlyFormLabels'
import { canExtend, formatServiceTime, LIMIT_BADGES, OUTCOME_LABELS, UFRN_LINK_LABELS } from '@/lib/serviceUserLabels'
import { formatDateBR, normalizeText } from '@/lib/utils'
import { ExtensionModal } from './components/ExtensionModal'
import { StatusModal } from './components/StatusModal'

type Filter = 'all' | 'attention' | 'extended' | 'closed'

const NEEDS_ATTENTION: LimitStatus[] = ['nearOneYear', 'overOneYear', 'overTwoYears']

const matchesFilter = (item: ServiceUserCase, filter: Filter) => {
  if (filter === 'attention') return NEEDS_ATTENTION.includes(item.limit)
  if (filter === 'extended') return item.limit === 'extended'
  if (filter === 'closed') return item.limit === 'closed'
  return true
}

function LimitCell({ item }: { item: ServiceUserCase }) {
  const badge = LIMIT_BADGES[item.limit]
  return (
    <div className="flex flex-col items-start gap-1">
      <Badge tone={badge.tone}>{badge.label}</Badge>
      {item.limitDate && item.limit !== 'closed' && (
        <span className="text-xs text-slate-500 dark:text-slate-400">até {formatDateBR(item.limitDate)}</span>
      )}
      {item.extension && (
        <span className="text-xs text-slate-500 dark:text-slate-400" title={item.extension.reason}>
          Autorizada por {item.extension.authorizedBy} em {formatDateBR(item.extension.authorizedOn)}
        </span>
      )}
    </div>
  )
}

export function ServiceUsersPage() {
  const cases = useServiceUserCases()
  const extend = useExtendService()
  const changeStatus = useChangeStatus()
  const showToast = useToast()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [extending, setExtending] = useState<ServiceUserCase | null>(null)
  const [updatingStatus, setUpdatingStatus] = useState<ServiceUserCase | null>(null)

  const count = (limit: LimitStatus) => cases.filter((item) => item.limit === limit).length
  const query = normalizeText(search.trim())
  const rows = cases.filter((item) => matchesFilter(item, filter) && normalizeText(item.name).includes(query))

  return (
    <>
      <PageHeader
        title="Usuários e casos"
        subtitle="Tempo desde o primeiro atendimento, pelas fichas validadas. O limite é de 1 ano, prorrogável uma vez por mais 1."
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Perto de 1 ano" value={count('nearOneYear')} detail="Faltam menos de 2 meses" />
        <StatTile label="Passaram de 1 ano" value={count('overOneYear')} detail="Sem prorrogação registrada" />
        <StatTile label="Em prorrogação" value={count('extended')} detail="Até 2 anos de atendimento" />
        <StatTile label="Passaram de 2 anos" value={count('overTwoYears')} detail="Limite máximo atingido" />
      </div>

      <Card title="Usuários atendidos" description="Um registro por usuário, com todas as modalidades em que foi atendido.">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <Input
            type="search"
            aria-label="Buscar usuário"
            placeholder="Buscar pelo nome"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="sm:max-w-xs"
          />
          <SelectMenu
            ariaLabel="Filtrar casos"
            className="sm:w-64"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'Todos os casos' },
              { value: 'attention', label: 'Precisam de atenção', tone: 'warning' },
              { value: 'extended', label: 'Em prorrogação', tone: 'info' },
              { value: 'closed', label: 'Encerrados' },
            ]}
          />
        </div>

        <DataTable
          rowKey={(item) => item.id}
          rows={rows}
          emptyMessage={search || filter !== 'all' ? 'Nenhum usuário com esses filtros.' : 'Nenhum usuário atendido.'}
          columns={[
            {
              key: 'name',
              title: 'Usuário',
              render: (item) => (
                <div>
                  <p className="font-medium text-slate-900 dark:text-slate-50">{item.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {[UFRN_LINK_LABELS[item.ufrnLink], item.course].filter(Boolean).join(' · ')}
                  </p>
                </div>
              ),
            },
            {
              key: 'modalities',
              title: 'Modalidades',
              render: (item) => item.modalities.map((modality) => MODALITY_LABELS[modality]).join(', '),
            },
            {
              key: 'firstSession',
              title: 'Primeiro atendimento',
              render: (item) => (item.firstSession ? formatDateBR(item.firstSession) : '—'),
            },
            {
              key: 'time',
              title: 'Tempo',
              render: (item) => (item.monthsInService === null ? '—' : formatServiceTime(item.monthsInService)),
            },
            { key: 'limit', title: 'Limite', render: (item) => <LimitCell item={item} /> },
            {
              key: 'outcome',
              title: 'Situação',
              render: (item) =>
                [item.outcome, item.secondOutcome]
                  .filter((outcome) => outcome !== null)
                  .map((outcome) => OUTCOME_LABELS[outcome])
                  .join(' · ') || '—',
            },
            {
              key: 'actions',
              title: <span className="sr-only">Ações</span>,
              align: 'right',
              render: (item) => (
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setUpdatingStatus(item)}>
                    Situação
                  </Button>
                  {canExtend(item.limit) && (
                    <Button size="sm" variant="secondary" onClick={() => setExtending(item)}>
                      Prorrogar
                    </Button>
                  )}
                </div>
              ),
            },
          ]}
        />
      </Card>

      <StatusModal
        key={`status-${updatingStatus?.id}`}
        serviceUser={updatingStatus}
        isSubmitting={changeStatus.isPending}
        onClose={() => setUpdatingStatus(null)}
        onConfirm={(input) => {
          if (!updatingStatus) return
          changeStatus.mutate(
            { id: updatingStatus.id, input },
            {
              onSuccess: (updated) => {
                setUpdatingStatus(null)
                showToast(`Situação de ${updated.name} atualizada.`)
              },
              onError: (error) => showToast(error instanceof Error ? error.message : 'Não foi possível registrar. Tente de novo.'),
            },
          )
        }}
      />

      <ExtensionModal
        key={extending?.id}
        serviceUser={extending}
        isSubmitting={extend.isPending}
        onClose={() => setExtending(null)}
        onConfirm={(input) => {
          if (!extending) return
          extend.mutate(
            { id: extending.id, input },
            {
              onSuccess: (updated) => {
                setExtending(null)
                showToast(`Atendimento de ${updated.name} prorrogado até ${updated.limitDate && formatDateBR(updated.limitDate)}.`)
              },
              onError: (error) => showToast(error instanceof Error ? error.message : 'Não foi possível registrar. Tente de novo.'),
            },
          )
        }}
      />
    </>
  )
}
