import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { DateField } from '@/components/ui/DateField'
import { Input, Label } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { SelectMenu } from '@/components/ui/SelectMenu'
import { ACTIVITY_CATEGORIES, ACTIVITY_CATEGORY_LABELS } from '@/lib/activityLabels'
import type { ActivityCategory, ActivityInput, ActivityOptions } from '@/lib/api/activities'
import { localToday } from '@/lib/utils'

interface Props {
  open: boolean
  options: ActivityOptions
  isSubmitting: boolean
  onClose: () => void
  onConfirm: (input: ActivityInput) => void
}

const NO_PROJECT = 'none'

const legendClass = 'mb-2 text-sm font-medium text-slate-700 dark:text-slate-200'
const choiceClass = 'flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200'

/**
 * Registro de uma atividade coletiva (UC08). Supervisão pede o supervisor e os atuantes presentes, que viram as
 * participações; fora do SEPA, pede o local.
 */
export function ActivityModal({ open, options, isSubmitting, onClose, onConfirm }: Props) {
  const today = localToday()
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(today)
  const [category, setCategory] = useState<ActivityCategory>('group')
  const [projectId, setProjectId] = useState(NO_PROJECT)
  const [atSepa, setAtSepa] = useState(true)
  const [location, setLocation] = useState('')
  const [participations, setParticipations] = useState('')
  const [supervisorId, setSupervisorId] = useState('')
  const [attendeeIds, setAttendeeIds] = useState<string[]>([])

  const isSupervision = category === 'supervision'
  const practitioners = options.supervisors.find((supervisor) => supervisor.id === supervisorId)?.practitioners ?? []
  const count = Number(participations)

  const isComplete =
    title.trim() &&
    date &&
    (atSepa || location.trim()) &&
    (isSupervision ? supervisorId && attendeeIds.length > 0 : Number.isInteger(count) && count > 0)

  const toggleAttendee = (id: string, present: boolean) =>
    setAttendeeIds((ids) => (present ? [...ids, id] : ids.filter((existing) => existing !== id)))

  const confirm = () =>
    onConfirm({
      title: title.trim(),
      date,
      category,
      projectId: projectId === NO_PROJECT ? null : projectId,
      atSepa,
      location: atSepa ? null : location.trim(),
      participations: isSupervision ? null : count,
      supervisorId: isSupervision ? supervisorId : null,
      attendeeIds: isSupervision ? attendeeIds : [],
    })

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Registrar atividade"
      description="A categoria e o projeto definem em qual relatório a atividade entra."
      actions={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button disabled={!isComplete || isSubmitting} onClick={confirm}>
            {isSubmitting ? 'Registrando…' : 'Registrar atividade'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div>
          <Label htmlFor="activity-title">Atividade</Label>
          <Input
            id="activity-title"
            maxLength={180}
            placeholder="Ex.: Oficina de manejo da ansiedade"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="activity-date">Data</Label>
            <DateField id="activity-date" value={date} onChange={setDate} max={today} />
          </div>
          <SelectMenu<ActivityCategory>
            label="Categoria"
            searchable={false}
            value={category}
            onChange={setCategory}
            options={ACTIVITY_CATEGORIES.map((value) => ({ value, label: ACTIVITY_CATEGORY_LABELS[value] }))}
          />
          <SelectMenu
            label="Projeto"
            value={projectId}
            onChange={setProjectId}
            options={[
              { value: NO_PROJECT, label: 'Sem projeto' },
              ...options.projects.map((project) => ({
                value: project.id,
                label: project.name,
                description: project.own ? 'Projeto próprio: fica fora do relatório do Interações' : undefined,
              })),
            ]}
          />
        </div>

        <fieldset>
          <legend className={legendClass}>Local</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <label className={choiceClass}>
              <input
                type="radio"
                name="activity-place"
                checked={atSepa}
                onChange={() => setAtSepa(true)}
                className="size-4 accent-sepa-600"
              />
              No SEPA
            </label>
            <label className={choiceClass}>
              <input
                type="radio"
                name="activity-place"
                checked={!atSepa}
                onChange={() => setAtSepa(false)}
                className="size-4 accent-sepa-600"
              />
              Fora do SEPA
            </label>
          </div>
          {!atSepa && (
            <Input
              aria-label="Onde foi a atividade"
              className="mt-3"
              maxLength={150}
              placeholder="Ex.: Escola Estadual Atheneu"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            />
          )}
        </fieldset>

        {isSupervision ? (
          <div className="flex flex-col gap-4">
            <SelectMenu
              label="Supervisor"
              placeholder="Escolha o supervisor"
              value={supervisorId}
              onChange={(id) => {
                setSupervisorId(id)
                setAttendeeIds([])
              }}
              options={options.supervisors.map((supervisor) => ({ value: supervisor.id, label: supervisor.name }))}
            />
            {supervisorId && (
              <fieldset>
                <legend className={legendClass}>Atuantes presentes</legend>
                {practitioners.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">Nenhum atuante acompanhado por este supervisor.</p>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {practitioners.map((practitioner) => (
                      <label key={practitioner.id} className={choiceClass}>
                        <input
                          type="checkbox"
                          checked={attendeeIds.includes(practitioner.id)}
                          onChange={(event) => toggleAttendee(practitioner.id, event.target.checked)}
                          className="size-4 accent-sepa-600"
                        />
                        {practitioner.name}
                      </label>
                    ))}
                  </div>
                )}
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Cada presente conta como uma participação.</p>
              </fieldset>
            )}
          </div>
        ) : (
          <div className="max-w-48">
            <Label htmlFor="activity-participations">Participações</Label>
            <Input
              id="activity-participations"
              type="number"
              inputMode="numeric"
              min={1}
              value={participations}
              onChange={(event) => setParticipations(event.target.value)}
            />
          </div>
        )}
      </div>
    </Modal>
  )
}
