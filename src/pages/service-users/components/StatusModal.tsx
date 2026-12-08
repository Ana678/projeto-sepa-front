import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { DateField } from '@/components/ui/DateField'
import { Label, Textarea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { SelectMenu } from '@/components/ui/SelectMenu'
import type { Outcome, ServiceUserCase, StatusChange, StatusChangeInput } from '@/lib/api/serviceUsers'
import { useStatusHistory } from '@/lib/hooks/useServiceUserCases'
import { OUTCOME_LABELS, OUTCOMES } from '@/lib/serviceUserLabels'
import { formatDateBR, formatDateTimeBR, localToday } from '@/lib/utils'

interface Props {
  serviceUser: ServiceUserCase | null
  isSubmitting: boolean
  onClose: () => void
  onConfirm: (input: StatusChangeInput) => void
}

const NONE = 'none'

const outcomesText = (change: Pick<StatusChange, 'outcome' | 'secondOutcome'>) =>
  [change.outcome, change.secondOutcome]
    .filter((outcome) => outcome !== null)
    .map((outcome) => OUTCOME_LABELS[outcome])
    .join(' · ')

function History({ serviceUserId }: { serviceUserId: string }) {
  const history = useStatusHistory(serviceUserId)

  if (history.isPending) return <p className="text-sm text-slate-500 dark:text-slate-400">Carregando histórico…</p>
  if (history.isError) return <p className="text-sm text-red-700 dark:text-red-300">Não foi possível carregar o histórico.</p>
  if (history.data.length === 0) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">Nenhuma mudança registrada ainda.</p>
  }
  return (
    <ol className="flex flex-col gap-3">
      {history.data.map((change) => (
        <li key={change.id} className="border-l-2 border-sepa-200 pl-3 dark:border-sepa-300/30">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-50">
            {formatDateBR(change.date)} · {outcomesText(change)}
          </p>
          <p className="mt-0.5 whitespace-pre-line text-sm text-slate-700 dark:text-slate-300">{change.note}</p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Registrado por {change.registeredBy} em {formatDateTimeBR(change.registeredAt)}
          </p>
        </li>
      ))}
    </ol>
  )
}

/**
 * Situação do caso em dois campos (um encaminhamento não encerra o atendimento no SEPA), com data e observação.
 * Cada mudança entra no histórico, para quem assumir a função depois.
 */
export function StatusModal({ serviceUser, isSubmitting, onClose, onConfirm }: Props) {
  const today = localToday()
  const history = useStatusHistory(serviceUser?.id)
  const lastChange = history.data?.[0]?.date
  const [outcome, setOutcome] = useState<Outcome>(serviceUser?.outcome ?? 'inService')
  const [secondOutcome, setSecondOutcome] = useState<Outcome | typeof NONE>(serviceUser?.secondOutcome ?? NONE)
  const [date, setDate] = useState(today)
  const [note, setNote] = useState('')

  const options = OUTCOMES.map((value) => ({ value, label: OUTCOME_LABELS[value] }))
  const canConfirm = note.trim() && date && outcome !== secondOutcome && !isSubmitting

  return (
    <Modal
      open={serviceUser !== null}
      onClose={onClose}
      size="lg"
      title="Situação do caso"
      description={serviceUser && `${serviceUser.name}. Cada mudança fica no histórico com a data e a observação.`}
      actions={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button
            disabled={!canConfirm}
            onClick={() => onConfirm({ outcome, secondOutcome: secondOutcome === NONE ? null : secondOutcome, date, note: note.trim() })}
          >
            {isSubmitting ? 'Registrando…' : 'Registrar mudança'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <SelectMenu<Outcome> label="Situação" value={outcome} onChange={setOutcome} options={options} />
            <SelectMenu<Outcome | typeof NONE>
              label="Segunda situação"
              value={secondOutcome}
              onChange={setSecondOutcome}
              options={[{ value: NONE, label: 'Nenhuma' }, ...options.filter((option) => option.value !== outcome)]}
            />
            <div>
              <Label htmlFor="status-date">Data da mudança</Label>
              <DateField id="status-date" value={date} onChange={setDate} min={lastChange} max={today} />
            </div>
          </div>
          <div>
            <Label htmlFor="status-note">Observação</Label>
            <Textarea
              id="status-note"
              rows={3}
              maxLength={1000}
              placeholder="Ex.: alta combinada com a supervisora; usuário encaminhado à fonoaudiologia."
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </div>
        </div>

        <section aria-labelledby="status-history">
          <h3 id="status-history" className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-50">
            Histórico
          </h3>
          {serviceUser && <History serviceUserId={serviceUser.id} />}
        </section>
      </div>
    </Modal>
  )
}
