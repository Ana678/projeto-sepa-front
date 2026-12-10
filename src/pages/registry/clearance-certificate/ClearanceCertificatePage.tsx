import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Field'
import { Icon, IconSearch } from '@/components/ui/icons'
import { PageHeader } from '@/components/ui/PageHeader'
import type { HistoryLink, HistoryYear, StudentHistory } from '@/lib/api/clearanceCertificate'
import { EXTERNAL_LINKS } from '@/lib/externalLinks'
import {
  useIssueClearanceCertificate,
  useMarkSipac,
  useResolvePendency,
  useStudentHistory,
  useStudents,
} from '@/lib/hooks/useClearanceCertificate'
import { useToast } from '@/lib/hooks/useToast'
import { linkLabel } from '@/lib/monthlyFormLabels'
import { cn, formatDateBR, normalizeText } from '@/lib/utils'
import { PendencyItem } from './PendencyItem'

const plural = (count: number, one: string, many: string) => (count === 1 ? one : many.replace('#', String(count)))

/** "Estágio · 4º ano · supervisão de Profa. Helena Duarte · 02/03/2026 a 18/12/2026" */
function describeLink(link: HistoryLink) {
  return [
    linkLabel(link),
    link.supervisorName && `supervisão de ${link.supervisorName}`,
    `${formatDateBR(link.start)} ${link.end ? `a ${formatDateBR(link.end)}` : 'em diante'}`,
  ]
    .filter(Boolean)
    .join(' · ')
}

function downloadPdf(blob: Blob, studentName: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `nada-consta-${normalizeText(studentName).replace(/[^a-z0-9]+/g, '-')}.pdf`
  anchor.click()
  URL.revokeObjectURL(url)
}

export function ClearanceCertificatePage({ selectedId }: { selectedId?: string }) {
  const navigate = useNavigate()
  const students = useStudents()
  const [search, setSearch] = useState('')
  // o discente escolhido fica na URL: voltar do painel do mês cai no mesmo aluno
  const currentId = selectedId ?? students[0]?.id ?? null
  const select = (id: string) => navigate({ to: '/registry/clearance', search: { student: id }, replace: true })
  const results = students.filter((student) => normalizeText(student.name).includes(normalizeText(search)))

  return (
    <>
      <PageHeader title="Nada Consta" subtitle="Histórico do discente em todos os anos em que atuou no SEPA." />

      <div className="grid items-start gap-5 lg:grid-cols-[18rem_1fr]">
        <Card title="Buscar discente">
          <div className="relative">
            <IconSearch
              size={18}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            />
            <Input
              placeholder="Nome do discente"
              aria-label="Nome do discente"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-9"
            />
          </div>
          <ul className="mt-3 space-y-1">
            {results.map((student) => (
              <li key={student.id}>
                <button
                  type="button"
                  onClick={() => select(student.id)}
                  aria-current={student.id === currentId ? 'true' : undefined}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm',
                    student.id === currentId
                      ? 'bg-sepa-50 font-medium text-sepa-800 dark:bg-sepa-900/50 dark:text-sepa-100'
                      : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/60',
                  )}
                >
                  <span className="truncate">{student.name}</span>
                  {student.pendencyCount > 0 ? (
                    <span
                      className="shrink-0 rounded-full bg-red-100 px-1.5 text-xs font-semibold text-red-700 tabular-nums dark:bg-red-400/15 dark:text-red-300"
                      title={plural(student.pendencyCount, '1 pendência', '# pendências')}
                    >
                      {student.pendencyCount}
                    </span>
                  ) : (
                    <Icon name="check_circle" size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                  )}
                </button>
              </li>
            ))}
            {results.length === 0 && <li className="px-3 py-2 text-sm text-slate-500 dark:text-slate-400">Nenhum discente encontrado.</li>}
          </ul>
        </Card>

        {currentId ? (
          <StudentPanel key={currentId} id={currentId} />
        ) : (
          <Card>
            <p className="text-sm text-slate-500 dark:text-slate-400">Nenhum discente com vínculo no SEPA ainda.</p>
          </Card>
        )}
      </div>
    </>
  )
}

function StudentPanel({ id }: { id: string }) {
  const { data: history, isPending, isError, error, refetch } = useStudentHistory(id)

  if (isPending) {
    return (
      <Card>
        <p className="text-sm text-slate-500 dark:text-slate-400">Carregando o histórico…</p>
      </Card>
    )
  }
  if (isError) {
    return (
      <Alert tone="error" title="Não foi possível carregar o histórico">
        {error.message}{' '}
        <button type="button" onClick={() => refetch()} className="font-medium underline">
          Tentar de novo
        </button>
      </Alert>
    )
  }
  return <StudentHistoryCard history={history} />
}

function StudentHistoryCard({ history }: { history: StudentHistory }) {
  const showToast = useToast()
  const issue = useIssueClearanceCertificate()
  const markSipac = useMarkSipac(history.id)
  const resolvePendency = useResolvePendency(history.id)
  const years = history.years.map((item) => item.year).sort()
  const blocked = history.pendencyCount > 0

  function handleIssue() {
    issue.mutate(history.id, {
      onSuccess: (pdf) => {
        downloadPdf(pdf, history.name)
        showToast(`Nada Consta de ${history.name} emitido.`)
      },
      onError: () => showToast('Não foi possível emitir. Confira se ainda há pendências e tente de novo.'),
    })
  }

  function handleResolve(pendencyId: string) {
    resolvePendency.mutate(pendencyId, {
      onSuccess: () => showToast('Pendência marcada como resolvida.'),
      onError: (error) => showToast(error.message),
    })
  }

  function handleSipac(year: number, inserted: boolean) {
    markSipac.mutate(
      { year, inserted },
      {
        onSuccess: () => showToast(inserted ? `${year} marcado como incluído no SIPAC.` : `${year} desmarcado do SIPAC.`),
        onError: (error) => showToast(error.message),
      },
    )
  }

  return (
    <Card
      title={history.name}
      description={
        years.length === 1 ? `Atuou no SEPA em ${years[0]}` : `Atuou no SEPA em ${years.slice(0, -1).join(', ')} e ${years.at(-1)}`
      }
      actions={
        <Button
          onClick={handleIssue}
          disabled={blocked || issue.isPending}
          title={blocked ? 'Resolva as pendências para emitir.' : undefined}
        >
          <Icon name="download" size={18} /> {issue.isPending ? 'Emitindo…' : 'Emitir Nada Consta'}
        </Button>
      }
    >
      <div className="mb-5">
        {blocked ? (
          <Alert tone="error" title={plural(history.pendencyCount, '1 pendência impede a emissão', '# pendências impedem a emissão')}>
            Fichas saem daqui quando o supervisor valida; as da planilha e do {EXTERNAL_LINKS.sigsaude.name} você confere e marca como
            resolvidas.
          </Alert>
        ) : (
          <Alert tone="success" title="Sem pendências em nenhum ano">
            O Nada Consta pode ser emitido: o PDF sai com os vínculos de cada ano.
          </Alert>
        )}
      </div>

      <ol className="relative space-y-6 border-l-2 border-sepa-100 pl-6 dark:border-sepa-800">
        {history.years.map((item) => (
          <YearEntry
            key={item.year}
            item={item}
            onResolve={handleResolve}
            resolvingId={resolvePendency.isPending ? resolvePendency.variables : null}
            onSipacChange={(inserted) => handleSipac(item.year, inserted)}
            isSavingSipac={markSipac.isPending && markSipac.variables?.year === item.year}
          />
        ))}
      </ol>
    </Card>
  )
}

interface YearEntryProps {
  item: HistoryYear
  onResolve: (pendencyId: string) => void
  resolvingId: string | null
  onSipacChange: (inserted: boolean) => void
  isSavingSipac: boolean
}

function YearEntry({ item, onResolve, resolvingId, onSipacChange, isSavingSipac }: YearEntryProps) {
  const ok = item.pendencies.length === 0
  return (
    <li className="relative">
      <span
        className={cn(
          'absolute top-1 -left-[1.95rem] size-3.5 rounded-full ring-4 ring-white dark:ring-slate-900',
          ok ? 'bg-emerald-500' : 'bg-red-500',
        )}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-50">{item.year}</p>
          {ok ? (
            <Badge tone="success">Sem pendências</Badge>
          ) : (
            <Badge tone="error">{plural(item.pendencies.length, '1 pendência', '# pendências')}</Badge>
          )}
        </div>
        <SipacToggle year={item.year} inserted={item.insertedInSipac} onChange={onSipacChange} isSaving={isSavingSipac} />
      </div>

      <ul className="mt-1 space-y-0.5 text-sm text-slate-600 dark:text-slate-300">
        {item.links.map((link) => (
          <li key={link.id}>{describeLink(link)}</li>
        ))}
      </ul>

      {!ok && (
        <ul className="mt-3 space-y-2">
          {item.pendencies.map((pendency) => (
            <PendencyItem
              key={pendency.id ?? `${pendency.linkId}-${pendency.reference}`}
              pendency={pendency}
              onResolve={onResolve}
              isResolving={pendency.id !== null && resolvingId === pendency.id}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

function SipacToggle({
  year,
  inserted,
  onChange,
  isSaving,
}: {
  year: number
  inserted: boolean
  onChange: (inserted: boolean) => void
  isSaving: boolean
}) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
        <input
          type="checkbox"
          checked={inserted}
          disabled={isSaving}
          onChange={(event) => onChange(event.target.checked)}
          aria-label={`${year} incluído no SIPAC`}
          className="size-4 accent-sepa-600"
        />
        Incluído no SIPAC
      </label>
      {!inserted && (
        <a
          href={EXTERNAL_LINKS.sipac.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-sepa-700 hover:underline dark:text-sepa-200"
        >
          Abrir {EXTERNAL_LINKS.sipac.name} <Icon name="open_in_new" size={16} />
          <span className="sr-only">(abre em nova aba)</span>
        </a>
      )}
    </div>
  )
}
