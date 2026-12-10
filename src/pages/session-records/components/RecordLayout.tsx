import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Icon } from '@/components/ui/icons'
import type { Modality } from '@/lib/api/monthlyForms'
import type { SessionRecord, SessionRecordEvent } from '@/lib/api/sessionRecords'
import { mySessionRecordsQuery, supervisedSessionRecordsQuery } from '@/lib/hooks/useSessionRecords'
import { MODALITY_LABELS } from '@/lib/monthlyFormLabels'
import { formatDateBR } from '@/lib/utils'
import { ConfidentialNotice, RecordHistory } from './RecordHistory'
import { SessionRecordStatusBadge } from './SessionRecordStatusBadge'

/** Prontuário em tela grande: o documento à esquerda (rola sozinho) e o contexto da sessão à direita. */
export function RecordLayout({ main, aside }: { main: ReactNode; aside: ReactNode }) {
  return (
    <div className="flex h-full flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-6">{main}</div>
      <aside className="space-y-6 overflow-y-auto border-t border-slate-100 bg-slate-50/60 px-4 py-5 sm:px-5 lg:border-t-0 lg:border-l dark:border-slate-800 dark:bg-slate-950/40">
        {aside}
      </aside>
    </div>
  )
}

export function AsideSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">{title}</h3>
      {children}
    </section>
  )
}

interface SessionInfo {
  serviceUserName: string
  date: string
  modality: Modality
  practitionerName?: string
  supervisorName: string | null
}

export function SessionDetails({ session, status }: { session: SessionInfo; status?: SessionRecord['status'] }) {
  const rows = [
    ['Paciente', session.serviceUserName],
    ['Sessão', `${formatDateBR(session.date)} · ${MODALITY_LABELS[session.modality]}`],
    ['Atendido por', session.practitionerName],
    ['Supervisão', session.supervisorName],
  ].filter((row): row is [string, string] => Boolean(row[1]))
  return (
    <AsideSection title="Sessão">
      <dl className="space-y-2 text-sm">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-slate-500 dark:text-slate-400">{label}</dt>
            <dd className="font-medium text-slate-900 dark:text-slate-50">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 flex flex-wrap gap-2">
        {status && <SessionRecordStatusBadge status={status} />}
        <ConfidentialNotice />
      </div>
    </AsideSection>
  )
}

export function HistoryAside({ events }: { events: SessionRecordEvent[] }) {
  if (events.length === 0) return null
  return (
    <AsideSection title="Andamento">
      <RecordHistory events={events} />
    </AsideSection>
  )
}

/** Prontuários anteriores do mesmo paciente, para dar continuidade: quem atendeu vê os seus; o supervisor, os que recebeu. */
export function PreviousRecords({
  serviceUserId,
  before,
  viewer,
}: {
  serviceUserId: string
  before: string
  viewer: 'practitioner' | 'supervisor'
}) {
  const mine = useQuery({ ...mySessionRecordsQuery(), enabled: viewer === 'practitioner' })
  const supervised = useQuery({ ...supervisedSessionRecordsQuery(), enabled: viewer === 'supervisor' })
  const all = viewer === 'practitioner' ? (mine.data?.records ?? []) : (supervised.data ?? [])
  const previous = all
    .filter((record) => record.serviceUserId === serviceUserId && record.date < before && record.text.trim())
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6)

  return (
    <AsideSection title="Sessões anteriores">
      {previous.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">Nenhum prontuário anterior com este paciente.</p>
      ) : (
        <ul className="space-y-2">
          {previous.map((record) => (
            <li key={record.id}>
              <details className="group rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-sm">
                  <Icon name="chevron_right" size={18} className="text-slate-400 transition-transform group-open:rotate-90" />
                  <span className="flex-1 font-medium text-slate-800 tabular-nums dark:text-slate-100">{formatDateBR(record.date)}</span>
                  <SessionRecordStatusBadge status={record.status} />
                </summary>
                <p className="max-h-60 overflow-y-auto border-t border-slate-100 px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap text-slate-700 dark:border-slate-800 dark:text-slate-200">
                  {record.text}
                </p>
              </details>
            </li>
          ))}
        </ul>
      )}
    </AsideSection>
  )
}

export function RecordDocument({ text }: { text: string }) {
  return (
    <article className="mx-auto w-full max-w-3xl text-base leading-relaxed whitespace-pre-wrap text-slate-800 dark:text-slate-100">
      {text}
    </article>
  )
}
