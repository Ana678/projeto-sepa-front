import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { Input } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { SelectMenu } from '@/components/ui/SelectMenu'
import { StatTile } from '@/components/ui/StatTile'
import { type Clearance, canTakeKey } from '@/lib/api/clearance'
import { CLEARANCE_BADGES, clearanceLinksLabel, clearanceWindow } from '@/lib/clearanceLabels'
import { useClearances, useRegisterKeyPickup } from '@/lib/hooks/useClearance'
import { useToast } from '@/lib/hooks/useToast'
import { formatDayMonth, localToday, normalizeText } from '@/lib/utils'

type Filter = 'all' | 'allowed' | 'denied'

const matchesFilter = (item: Clearance, filter: Filter) => {
  if (filter === 'allowed') return canTakeKey(item.status)
  if (filter === 'denied') return !canTakeKey(item.status)
  return true
}

export function ReceptionKeysPage() {
  const clearances = useClearances()
  const registerPickup = useRegisterKeyPickup()
  const showToast = useToast()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [handingOver, setHandingOver] = useState<Clearance | null>(null)

  const period = clearanceWindow(localToday())
  const query = normalizeText(search.trim())
  const rows = clearances.filter((item) => matchesFilter(item, filter) && normalizeText(item.name).includes(query))
  const allowed = clearances.filter((item) => canTakeKey(item.status)).length
  const awaiting = clearances.filter((item) => item.status === 'awaiting').length
  const blocked = clearances.filter((item) => item.status === 'blocked').length

  function confirmHandOver() {
    if (!handingOver) return
    const { name } = handingOver
    registerPickup.mutate(handingOver.personId, {
      onSuccess: () => {
        setHandingOver(null)
        showToast(`Entrega da chave para ${name} registrada.`)
      },
      onError: (error) => showToast(error instanceof Error ? error.message : 'Não foi possível registrar. Tente de novo.'),
    })
  }

  return (
    <>
      <PageHeader
        title="Liberação de chaves"
        subtitle={`Janela de ${formatDayMonth(period.start)} a ${formatDayMonth(period.end)}. Busque a pessoa pelo nome antes de entregar a chave.`}
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label="Podem retirar" value={allowed} detail="Liberados ou com exceção do supervisor" />
        <StatTile label="Procurar o supervisor" value={awaiting} detail="Ficha aguardando validação" />
        <StatTile label="Procurar o Registro" value={blocked} detail="Bloqueados" />
      </div>

      <Card title="Pessoas com vínculo ativo" description="Só nome, vínculo e situação. A recepção não vê fichas nem usuários atendidos.">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <Input
            type="search"
            aria-label="Buscar pessoa"
            placeholder="Buscar pelo nome"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="sm:max-w-xs"
            autoFocus
          />
          <SelectMenu
            ariaLabel="Filtrar situação"
            className="sm:w-64"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'Todas as pessoas' },
              { value: 'allowed', label: 'Podem retirar', tone: 'success' },
              { value: 'denied', label: 'Não entregar', tone: 'warning' },
            ]}
          />
        </div>

        <DataTable
          rowKey={(item) => item.personId}
          rows={rows}
          emptyMessage={search || filter !== 'all' ? 'Ninguém com esses filtros.' : 'Nenhuma pessoa com vínculo ativo.'}
          columns={[
            {
              key: 'name',
              title: 'Pessoa',
              render: (item) => (
                <div>
                  <p className="font-medium text-slate-900 dark:text-slate-50">{item.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{clearanceLinksLabel(item.links)}</p>
                </div>
              ),
            },
            {
              key: 'status',
              title: 'Situação',
              render: (item) => <Badge tone={CLEARANCE_BADGES[item.status].tone}>{CLEARANCE_BADGES[item.status].label}</Badge>,
            },
            { key: 'guidance', title: 'Orientação', render: (item) => item.guidance },
            {
              key: 'actions',
              title: <span className="sr-only">Ações</span>,
              align: 'right',
              render: (item) =>
                canTakeKey(item.status) && (
                  <Button size="sm" variant="secondary" onClick={() => setHandingOver(item)}>
                    Registrar entrega
                  </Button>
                ),
            },
          ]}
        />
      </Card>

      <Modal
        open={handingOver !== null}
        onClose={() => setHandingOver(null)}
        title="Registrar entrega da chave"
        actions={
          <>
            <Button variant="secondary" onClick={() => setHandingOver(null)} disabled={registerPickup.isPending}>
              Cancelar
            </Button>
            <Button onClick={confirmHandOver} disabled={registerPickup.isPending}>
              {registerPickup.isPending ? 'Registrando…' : 'Registrar entrega'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          A retirada de <strong>{handingOver?.name}</strong> fica registrada com a data e a hora de agora.
        </p>
      </Modal>
    </>
  )
}
