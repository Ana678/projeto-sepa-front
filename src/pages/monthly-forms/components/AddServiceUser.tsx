import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { IconAdd } from '@/components/ui/icons'
import { SelectMenu } from '@/components/ui/SelectMenu'
import type { FormRow, Modality } from '@/lib/api/monthlyForms'
import type { ServiceUserOption } from '@/lib/api/serviceUsers'
import { MODALITIES, MODALITY_LABELS } from '@/lib/monthlyFormLabels'

interface Props {
  serviceUsers: ServiceUserOption[]
  existingRows: FormRow[]
  onAdd: (modality: Modality, serviceUser: ServiceUserOption) => void
}

export function AddServiceUser({ serviceUsers, existingRows, onAdd }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [modality, setModality] = useState<Modality>('psychotherapy')
  const [serviceUserId, setServiceUserId] = useState('')

  const available = serviceUsers.filter((user) => !existingRows.some((row) => row.modality === modality && row.serviceUserId === user.id))
  const selected = available.find((user) => user.id === serviceUserId)

  if (!isOpen) {
    return (
      <Button variant="secondary" onClick={() => setIsOpen(true)}>
        <IconAdd size={18} /> Adicionar usuário atendido
      </Button>
    )
  }

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-lg bg-slate-50 p-4 dark:bg-slate-800/50">
      <SelectMenu
        label="Modalidade"
        className="w-56"
        value={modality}
        onChange={(value) => {
          setModality(value)
          setServiceUserId('')
        }}
        options={MODALITIES.map((value) => ({ value, label: MODALITY_LABELS[value] }))}
      />
      <SelectMenu
        label="Usuário"
        searchable
        className="w-72"
        value={serviceUserId}
        onChange={setServiceUserId}
        placeholder={available.length ? 'Selecione o usuário…' : 'Todos já estão nesta modalidade'}
        disabled={!available.length}
        options={available.map((user) => ({
          value: user.id,
          label: user.name,
          description: user.modalities.map((value) => MODALITY_LABELS[value]).join(', '),
        }))}
      />
      <Button
        disabled={!selected}
        onClick={() => {
          if (!selected) return
          onAdd(modality, selected)
          setServiceUserId('')
          setIsOpen(false)
        }}
      >
        Adicionar
      </Button>
      <Button variant="ghost" onClick={() => setIsOpen(false)}>
        Cancelar
      </Button>
    </div>
  )
}
