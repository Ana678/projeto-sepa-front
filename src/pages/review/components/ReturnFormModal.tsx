import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { DateField } from '@/components/ui/DateField'
import { Label, Textarea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import type { ReturnFormInput } from '@/lib/api/review'
import { firstName, localToday } from '@/lib/utils'

interface Props {
  open: boolean
  practitionerName: string
  isSubmitting: boolean
  onClose: () => void
  onConfirm: (input: ReturnFormInput) => void
}

export function ReturnFormModal({ open, practitionerName, isSubmitting, onClose, onConfirm }: Props) {
  const [reason, setReason] = useState('')
  const [allowRooms, setAllowRooms] = useState(false)
  const [allowedUntil, setAllowedUntil] = useState('')
  const today = localToday()
  const name = firstName(practitionerName)

  const missingDate = allowRooms && !allowedUntil
  const canConfirm = reason.trim().length > 0 && !missingDate && !isSubmitting

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Devolver para correção"
      description={`${name} recebe o motivo e pode corrigir e enviar de novo.`}
      actions={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button
            variant="delete"
            disabled={!canConfirm}
            onClick={() => onConfirm({ reason: reason.trim(), roomsAllowedUntil: allowRooms ? allowedUntil : null })}
          >
            {isSubmitting ? 'Devolvendo…' : 'Devolver ficha'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div>
          <Label htmlFor="return-reason">O que precisa ser corrigido?</Label>
          <Textarea
            id="return-reason"
            rows={4}
            maxLength={2000}
            placeholder="Ex.: a sessão de 17/11 com Maria não está na ficha, mas consta no SigSaúde."
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            {name} pode usar as salas enquanto corrige?
          </legend>
          <div className="flex flex-col gap-2 text-sm text-slate-700 dark:text-slate-200">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="rooms"
                checked={!allowRooms}
                onChange={() => setAllowRooms(false)}
                className="size-4 accent-sepa-600"
              />
              Não
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="rooms"
                checked={allowRooms}
                onChange={() => setAllowRooms(true)}
                className="size-4 accent-sepa-600"
              />
              Sim, até uma data (exceção)
            </label>
          </div>
          {allowRooms && (
            <div className="mt-3 max-w-xs">
              <DateField value={allowedUntil} onChange={setAllowedUntil} min={today} />
            </div>
          )}
        </fieldset>
      </div>
    </Modal>
  )
}
