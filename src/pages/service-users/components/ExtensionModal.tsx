import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { DateField } from '@/components/ui/DateField'
import { Input, Label, Textarea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import type { ExtensionInput, ServiceUserCase } from '@/lib/api/serviceUsers'
import { formatDateBR, localToday } from '@/lib/utils'

interface Props {
  serviceUser: ServiceUserCase | null
  isSubmitting: boolean
  onClose: () => void
  onConfirm: (input: ExtensionInput) => void
}

const addYears = (iso: string, years: number) => `${Number(iso.slice(0, 4)) + years}${iso.slice(4)}`

export function ExtensionModal({ serviceUser, isSubmitting, onClose, onConfirm }: Props) {
  const today = localToday()
  const [authorizedBy, setAuthorizedBy] = useState('')
  const [authorizedOn, setAuthorizedOn] = useState(today)
  const [reason, setReason] = useState('')

  const canConfirm = authorizedBy.trim() && authorizedOn && reason.trim() && !isSubmitting
  const limitDate = serviceUser?.limitDate

  return (
    <Modal
      open={serviceUser !== null}
      onClose={onClose}
      title="Prorrogar atendimento"
      description={
        serviceUser &&
        limitDate &&
        `O atendimento de ${serviceUser.name} passa a ir até ${formatDateBR(addYears(limitDate, 1))}, em vez de ${formatDateBR(limitDate)}. A prorrogação só pode ser feita uma vez.`
      }
      actions={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button
            disabled={!canConfirm}
            onClick={() => onConfirm({ authorizedBy: authorizedBy.trim(), authorizedOn, reason: reason.trim() })}
          >
            {isSubmitting ? 'Registrando…' : 'Registrar prorrogação'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="extension-authorized-by">Quem autorizou</Label>
            <Input
              id="extension-authorized-by"
              maxLength={150}
              placeholder="Ex.: Coordenação do SEPA"
              value={authorizedBy}
              onChange={(event) => setAuthorizedBy(event.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="extension-authorized-on">Data da autorização</Label>
            <DateField id="extension-authorized-on" value={authorizedOn} onChange={setAuthorizedOn} max={today} />
          </div>
        </div>
        <div>
          <Label htmlFor="extension-reason">Motivo</Label>
          <Textarea
            id="extension-reason"
            rows={3}
            maxLength={1000}
            placeholder="Ex.: caso exige continuidade com a mesma equipe até o fim do tratamento."
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        </div>
      </div>
    </Modal>
  )
}
