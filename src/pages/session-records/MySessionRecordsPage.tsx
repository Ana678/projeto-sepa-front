import { useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { IconAdd, IconSend } from '@/components/ui/icons'
import { PageHeader } from '@/components/ui/PageHeader'
import { SelectMenu } from '@/components/ui/SelectMenu'
import { MIN_TEXT_TO_SUBMIT, type SessionRecord, type SessionRecordStatus, type SessionWithoutRecord } from '@/lib/api/sessionRecords'
import { useConfirm } from '@/lib/hooks/useConfirm'
import { useMySessionRecords, useSubmitSessionRecordDrafts } from '@/lib/hooks/useSessionRecords'
import { useToast } from '@/lib/hooks/useToast'
import { MODALITY_LABELS } from '@/lib/monthlyFormLabels'
import { lastSupervisorComment } from '@/lib/sessionRecordLabels'
import { formatDateBR, formatDayMonth } from '@/lib/utils'
import { ConfidentialNotice } from './components/RecordHistory'
import { SessionRecordModal } from './components/SessionRecordModal'
import { SessionRecordStatusBadge } from './components/SessionRecordStatusBadge'

type Filter = 'all' | 'none' | SessionRecordStatus

/** Uma linha da tabela: um prontuário ou uma sessão das fichas que ainda não tem. */
type Item = { kind: 'record'; record: SessionRecord } | { kind: 'pending'; session: SessionWithoutRecord }

const statusOf = (item: Item): Exclude<Filter, 'all'> => (item.kind === 'record' ? item.record.status : 'none')
const dataOf = (item: Item) => (item.kind === 'record' ? item.record : item.session)

/** O que pede ação vem primeiro (devolvido, sem prontuário, rascunho); dentro do grupo, a sessão mais recente. */
const ORDER: Record<Exclude<Filter, 'all'>, number> = { returned: 0, none: 1, draft: 2, awaitingSupervisor: 3, validated: 4 }

/** Quem atendeu: escreve o prontuário de cada sessão e acompanha a conferência do supervisor. */
export function MySessionRecordsPage() {
  const { records, sessionsWithoutRecord } = useMySessionRecords()
  const [filter, setFilter] = useState<Filter>('all')
  /** undefined: fechado; null: novo (escolhe a sessão); Item: abre esse prontuário ou escreve o dessa sessão. */
  const [open, setOpen] = useState<Item | null | undefined>(undefined)
  const [modalKey, setModalKey] = useState(0)
  const confirm = useConfirm()
  const showToast = useToast()
  const submitDrafts = useSubmitSessionRecordDrafts()

  const count = (status: SessionRecordStatus) => records.filter((record) => record.status === status).length
  const returned = count('returned')
  const items: Item[] = [
    ...records.map((record) => ({ kind: 'record' as const, record })),
    ...sessionsWithoutRecord.map((session) => ({ kind: 'pending' as const, session })),
  ]
  const rows = (filter === 'all' ? items : items.filter((item) => statusOf(item) === filter)).sort(
    (a, b) => ORDER[statusOf(a)] - ORDER[statusOf(b)] || dataOf(b).date.localeCompare(dataOf(a).date),
  )
  const pending = sessionsWithoutRecord.length
  const supervisors = [...new Set([...records, ...sessionsWithoutRecord].map((item) => item.supervisorName).filter(Boolean))]
  const supervisorText = supervisors.length === 1 ? supervisors[0] : 'Seu supervisor'

  const drafts = records.filter((record) => record.status === 'draft').sort((a, b) => a.date.localeCompare(b.date))
  // rascunho curto não pode ir: o botão de enviar todos fica desativado até completar
  const isShort = (record: SessionRecord) => record.status === 'draft' && record.text.trim().length < MIN_TEXT_TO_SUBMIT
  const shortDrafts = drafts.filter(isShort)

  const pendencies = (
    [
      returned > 0 && {
        filter: 'returned' as const,
        text: `${returned === 1 ? '1 prontuário devolvido' : `${returned} prontuários devolvidos`} por ${supervisorText}: abra, corrija e reenvie.`,
      },
      pending > 0 && {
        filter: 'none' as const,
        text: `${pending === 1 ? '1 sessão das fichas ainda sem prontuário' : `${pending} sessões das fichas ainda sem prontuário`}: use “Escrever”.`,
      },
      shortDrafts.length > 0 && {
        filter: 'draft' as const,
        text: `${shortDrafts.length === 1 ? '1 rascunho curto demais' : `${shortDrafts.length} rascunhos curtos demais`} para enviar (${shortDrafts.map((record) => formatDayMonth(record.date)).join(', ')}): complete até ${MIN_TEXT_TO_SUBMIT} caracteres.`,
      },
    ] as ({ filter: Filter; text: string } | false)[]
  ).filter((item): item is { filter: Filter; text: string } => Boolean(item))

  async function sendAllDrafts() {
    const many = drafts.length > 1
    const ok = await confirm({
      kind: 'send',
      title: many ? `Enviar os ${drafts.length} rascunhos?` : 'Enviar o rascunho?',
      message: (
        <>
          {drafts.map((record) => `${record.serviceUserName} (${formatDayMonth(record.date)})`).join(', ')}. {many ? 'Eles vão' : 'Ele vai'}{' '}
          para {supervisorText === 'Seu supervisor' ? 'o supervisor' : supervisorText} conferir e não dá mais para editar, a não ser que{' '}
          {many ? 'sejam devolvidos' : 'seja devolvido'}.
        </>
      ),
      confirmLabel: many ? `Enviar ${drafts.length} prontuários` : 'Enviar prontuário',
    })
    if (!ok) return
    submitDrafts.mutate(
      drafts.map((record) => record.id),
      {
        onSuccess: (sent) => showToast(sent.length === 1 ? 'Prontuário enviado.' : `${sent.length} prontuários enviados.`),
        onError: (error) => showToast(error instanceof Error ? error.message : 'Não foi possível enviar.'),
      },
    )
  }

  function openModal(item: Item | null) {
    setModalKey((key) => key + 1)
    setOpen(item)
  }

  return (
    <>
      <PageHeader
        title="Meus prontuários"
        subtitle={`Um prontuário por sessão. ${supervisorText} confere, valida ou devolve com comentário.`}
        actions={
          <div className="flex flex-wrap gap-2">
            {drafts.length > 0 && (
              <Button
                variant="secondary"
                onClick={sendAllDrafts}
                disabled={submitDrafts.isPending || shortDrafts.length > 0}
                title={shortDrafts.length > 0 ? 'Complete os rascunhos marcados em vermelho para enviar' : undefined}
              >
                <IconSend size={18} />{' '}
                {submitDrafts.isPending ? 'Enviando…' : drafts.length === 1 ? 'Enviar o rascunho' : `Enviar os ${drafts.length} rascunhos`}
              </Button>
            )}
            <Button onClick={() => openModal(null)}>
              <IconAdd size={18} /> Registrar prontuário
            </Button>
          </div>
        }
      />

      <div className="mb-5 space-y-3">
        {pendencies.length > 0 && (
          <Alert
            tone={shortDrafts.length > 0 || pending > 0 ? 'error' : 'warning'}
            title={pendencies.length === 1 ? 'Falta 1 coisa' : `Faltam ${pendencies.length} coisas`}
          >
            <ul className="mt-1 space-y-0.5">
              {pendencies.map((pendency) => (
                <li key={pendency.filter}>
                  <button type="button" onClick={() => setFilter(pendency.filter)} className="text-left underline-offset-2 hover:underline">
                    {pendency.text}
                  </button>
                </li>
              ))}
            </ul>
          </Alert>
        )}
        <ConfidentialNotice />
      </div>

      <Card
        title="Prontuários"
        description={`${pending} sem prontuário · ${count('awaitingSupervisor')} aguardando supervisor · ${count('draft')} em rascunho · ${count('validated')} validados`}
        actions={
          <SelectMenu
            ariaLabel="Filtrar por situação"
            size="sm"
            className="w-60"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: `Todos (${items.length})` },
              { value: 'returned', label: `Devolvidos (${returned})`, tone: 'warning' },
              { value: 'none', label: `Sem prontuário (${pending})` },
              { value: 'draft', label: `Rascunhos (${count('draft')})` },
              { value: 'awaitingSupervisor', label: `Aguardando supervisor (${count('awaitingSupervisor')})`, tone: 'info' },
              { value: 'validated', label: `Validados (${count('validated')})`, tone: 'success' },
            ]}
          />
        }
      >
        <DataTable
          rowKey={(item) => (item.kind === 'record' ? item.record.id : item.session.sessionId)}
          rows={rows}
          emptyMessage="Nada nesta situação."
          columns={[
            {
              key: 'session',
              title: 'Sessão',
              render: (item) => (
                <button type="button" onClick={() => openModal(item)} className="text-left">
                  <span className="block font-medium text-slate-900 hover:text-sepa-700 hover:underline dark:text-slate-50 dark:hover:text-sepa-200">
                    {dataOf(item).serviceUserName}
                  </span>
                  <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {formatDateBR(dataOf(item).date)} · {MODALITY_LABELS[dataOf(item).modality]}
                  </span>
                </button>
              ),
            },
            {
              key: 'status',
              title: 'Situação',
              render: (item) =>
                item.kind === 'record' ? (
                  isShort(item.record) ? (
                    <Badge tone="error">Rascunho curto</Badge>
                  ) : (
                    <SessionRecordStatusBadge status={item.record.status} />
                  )
                ) : (
                  <Badge tone="error">Sem prontuário</Badge>
                ),
            },
            {
              key: 'comment',
              title: 'Comentário do supervisor',
              render: (item) => {
                const comment = item.kind === 'record' && lastSupervisorComment(item.record)
                if (item.kind === 'record' && isShort(item.record)) {
                  return (
                    <span className="text-sm text-red-700 dark:text-red-300">
                      {item.record.text.trim().length} de {MIN_TEXT_TO_SUBMIT} caracteres: complete para enviar
                    </span>
                  )
                }
                return comment && <span className="line-clamp-2 text-sm text-slate-600 dark:text-slate-300">“{comment.comment}”</span>
              },
            },
            {
              key: 'action',
              title: '',
              align: 'right',
              render: (item) => {
                const status = statusOf(item)
                const isTodo = status === 'returned' || status === 'none' || (item.kind === 'record' && isShort(item.record))
                return (
                  <Button variant={isTodo ? 'primary' : 'secondary'} size="sm" onClick={() => openModal(item)}>
                    {status === 'none' ? 'Escrever' : status === 'returned' ? 'Corrigir' : status === 'draft' ? 'Continuar' : 'Ver'}
                  </Button>
                )
              },
            },
          ]}
        />
      </Card>

      {open !== undefined && (
        <SessionRecordModal
          key={modalKey}
          onClose={() => setOpen(undefined)}
          record={open?.kind === 'record' ? open.record : undefined}
          session={open?.kind === 'pending' ? open.session : undefined}
          choices={sessionsWithoutRecord}
        />
      )}
    </>
  )
}
