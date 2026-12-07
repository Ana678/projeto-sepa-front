import { useMemo, useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { PageHeader } from '@/components/ui/PageHeader'
import { SelectMenu } from '@/components/ui/SelectMenu'
import { StatTile } from '@/components/ui/StatTile'
import type { RegistryPanelRow, PanelStatus } from '@/lib/api/registryPanel'
import { LINK_TYPE_LABELS, linkLabel } from '@/lib/monthlyFormLabels'
import { useRegistryPanel } from '@/lib/hooks/useRegistryPanel'
import { formatDateTimeBR, formatReference, normalizeText } from '@/lib/utils'
import type { LinkType } from '@/lib/api/monthlyForms'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/icons'
import { useSendReminders } from '@/lib/hooks/useReminders'

type Filter = 'all' | 'pending' | LinkType

const LINK_FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Todas as fichas' },
  { value: 'pending', label: 'Sem envio' },
  { value: 'fourthYear', label: LINK_TYPE_LABELS.fourthYear },
  { value: 'fifthYear', label: LINK_TYPE_LABELS.fifthYear },
  { value: 'extension', label: LINK_TYPE_LABELS.extension },
  { value: 'graduate', label: LINK_TYPE_LABELS.graduate },
  { value: 'technician', label: LINK_TYPE_LABELS.technician },
]

const STATUS_BADGES: Record<PanelStatus, { label: string; tone: BadgeTone }> = {
  notStarted: { label: 'Não iniciada', tone: 'error' },
  draft: { label: 'Rascunho não enviado', tone: 'warning' },
  submitted: { label: 'Enviada', tone: 'info' },
  validated: { label: 'Validada', tone: 'success' },
}

function currentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

function PanelStatusBadge({ row }: { row: RegistryPanelRow }) {
  const status = STATUS_BADGES[row.status]

  return (
    <div>
      <Badge tone={status.tone}>{status.label}</Badge>

      {row.status === 'notStarted' && (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Nenhum atendimento lançado
        </p>
      )}

      {row.status === 'draft' && (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {row.sessions} {row.sessions === 1 ? 'sessão lançada' : 'sessões lançadas'}, falta enviar
        </p>
      )}

      {row.submittedAt && (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Enviada em {formatDateTimeBR(row.submittedAt)}
        </p>
      )}
    </div>
  )
}

function matchesFilter(row: RegistryPanelRow, filter: Filter) {
  if (filter === 'all') return true

  if (filter === 'pending') {
    return row.status === 'notStarted' || row.status === 'draft'
  }

  return row.linkType === filter
}

export function RegistryDashboardPage() {
  const [reference, setReference] = useState(currentMonth)
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')
  const sendReminders = useSendReminders()
  const [reminderMessage, setReminderMessage] = useState<string | null>(null)

  const { data, isPending, isError, error, refetch, isFetching } = useRegistryPanel(reference)

  const rows = useMemo(() => {
    if (!data) return []

    const term = normalizeText(search.trim())

    return data.forms.filter((row) => {
      if (!matchesFilter(row, filter)) return false
      if (!term) return true

      const searchable = normalizeText([
        row.practitionerName,
        row.project ?? '',
        row.supervisorName ?? '',
        linkLabel({ type: row.linkType, project: row.project }),
      ].join(' '))

      return searchable.includes(term)
    })
  }, [data, filter, search])

  const pending = data
    ? data.summary.naoIniciadas + data.summary.rascunhos
    : 0

  const expected = data?.summary.total ?? 0
  const submitted = data?.summary.enviadas ?? 0
  const validated = data?.summary.validadas ?? 0

  const pendingRows = data?.forms.filter(
    (row) => row.status === 'notStarted' || row.status === 'draft',
  ) ?? []

  function cobrarPendentes() {
    sendReminders.mutate(
      {
        reference,
        linkIds: pendingRows.map((row) => row.linkId),
      },
      {
        onSuccess: (result) => {
          setReminderMessage(`${result.enviados} lembrete(s) enviado(s) com sucesso.`)
        },
      },
    )
  }

  return (
    <>
      <PageHeader
        title="Painel do mês"
        subtitle={
          data
            ? `Acompanhamento das fichas de ${formatReference(data.reference)}`
            : 'Acompanhamento das fichas mensais dos atuantes.'
        }
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={cobrarPendentes}
              disabled={!pendingRows.length || sendReminders.isPending}
            >
              <Icon name="notifications_active" size={18} />
              {sendReminders.isPending
                ? 'Enviando...'
                : `Cobrar pendentes (${pendingRows.length})`}
            </Button>

            <Button
              variant="secondary"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              <Icon name="refresh" size={18} />
              Atualizar
            </Button>
          </div>
        }
      />

      {reminderMessage && (
        <div className="mb-4">
          <Alert tone="success" title="Cobrança realizada">
            {reminderMessage}
          </Alert>
        </div>
      )}

      {sendReminders.isError && (
        <div className="mb-4">
          <Alert tone="error" title="Não foi possível enviar os lembretes">
            {sendReminders.error.message}
          </Alert>
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-end gap-3">
        <div>
          <label
            htmlFor="panel-reference"
            className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Mês de referência
          </label>

          <input
            id="panel-reference"
            type="month"
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sepa-500 focus:ring-2 focus:ring-sepa-200 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-sepa-800"
          />
        </div>
      </div>

      {isPending && (
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {['Fichas esperadas', 'Enviadas', 'Validadas', 'Pendentes'].map((label) => (
            <StatTile key={label} label={label} value="—" />
          ))}
        </div>
      )}

      {isError && (
        <div className="mb-6">
          <Alert tone="error" title="Não foi possível carregar o painel">
            {error instanceof Error
              ? error.message
              : 'Ocorreu um erro ao consultar as fichas.'}
          </Alert>
        </div>
      )}

      {data && (
        <>
          <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatTile
              label="Fichas esperadas"
              value={expected}
            />

            <StatTile
              label="Enviadas"
              value={submitted}
              detail={`${data.summary.naoIniciadas} não iniciadas · ${data.summary.rascunhos} em rascunho`}
            />

            <StatTile
              label="Validadas pelo supervisor"
              value={validated}
            />

            <StatTile
              label="Pendentes"
              value={pending}
              detail="Não iniciadas ou em rascunho"
            />
          </div>

          {expected === 0 && (
            <div className="mb-6">
              <Alert tone="info" title="Nenhuma ficha esperada neste mês">
                Não há vínculos ativos para o mês de referência selecionado.
              </Alert>
            </div>
          )}

          <Card
            title="Situação por atuante"
            description={`${rows.length} ${rows.length === 1 ? 'ficha encontrada' : 'fichas encontradas'}`}
            actions={
              <div className="flex flex-wrap gap-2">
                <SelectMenu
                  ariaLabel="Filtrar fichas"
                  size="sm"
                  className="w-52"
                  value={filter}
                  onChange={setFilter}
                  options={LINK_FILTERS}
                />
              </div>
            }
          >
            <div className="mb-4">
              <div className="relative max-w-md">
                <span className="material-symbols-rounded pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-lg text-slate-400">
                  search
                </span>

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar atuante, projeto ou supervisor..."
                  aria-label="Buscar atuante, projeto ou supervisor"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sepa-500 focus:ring-2 focus:ring-sepa-200 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-sepa-800"
                />
              </div>
            </div>

            <DataTable
              rowKey={(row) => row.linkId}
              rows={rows}
              emptyMessage="Nenhuma ficha encontrada com os filtros selecionados."
              columns={[
                {
                  key: 'practitioner',
                  title: 'Atuante',
                  render: (row) => (
                    <div>
                      <p className="font-medium text-slate-900 dark:text-slate-50">
                        {row.practitionerName}
                      </p>

                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {linkLabel({ type: row.linkType, project: row.project })}
                      </p>

                      {row.supervisorName && (
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          Supervisão: {row.supervisorName}
                        </p>
                      )}
                    </div>
                  ),
                },
                {
                  key: 'status',
                  title: 'Ficha',
                  render: (row) => <PanelStatusBadge row={row} />,
                },
                {
                  key: 'sessions',
                  title: 'Sessões',
                  align: 'right',
                  render: (row) => row.sessions,
                },
              ]}
            />
          </Card>
        </>
      )}
    </>
  )
}
