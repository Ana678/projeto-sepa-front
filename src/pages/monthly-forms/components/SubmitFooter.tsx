import { Button } from '@/components/ui/Button'
import { IconError, IconSave, IconSend, IconSuccess } from '@/components/ui/icons'
import { type FormError, GENERAL } from '../validateMonthlyForm'

interface Props {
  errors: FormError[]
  supervisorName: string | null
  hasUnsavedChanges: boolean
  isSaving: boolean
  isSubmitting: boolean
  draftRecordCount: number
  onSave: () => void
  onSubmit: () => void
}

export function SubmitFooter({
  errors,
  supervisorName,
  hasUnsavedChanges,
  isSaving,
  isSubmitting,
  draftRecordCount,
  onSave,
  onSubmit,
}: Props) {
  const generalError = errors.find((error) => error.target === GENERAL)
  const isValid = errors.length === 0
  // só falta prontuário: a ficha em si está certa, o que falta é enviar os prontuários das datas
  const onlyRecordsMissing = !isValid && errors.every((error) => error.code.startsWith('SESSION_RECORD_'))
  const isBusy = isSaving || isSubmitting

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      {isValid ? (
        <p className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          <IconSuccess size={20} fill />
          {draftRecordCount === 0
            ? 'Tudo certo, com o prontuário de cada sessão enviado. '
            : `Tudo certo. ${draftRecordCount === 1 ? 'O prontuário em rascunho vai' : `Os ${draftRecordCount} prontuários em rascunho vão`} junto com a ficha. `}
          Ao enviar, {supervisorName ?? 'seu supervisor'} recebe a ficha completa para conferir.
        </p>
      ) : (
        <p className="flex items-center gap-2 text-sm font-medium text-red-700 dark:text-red-300">
          <IconError size={20} fill />
          {generalError
            ? generalError.message
            : onlyRecordsMissing
              ? errors.some((error) => error.code === 'SESSION_RECORD_SHORT')
                ? 'Há prontuários curtos demais: clique nas datas indicadas e complete as anotações.'
                : 'Falta escrever prontuários: clique nas datas sem prontuário. Os rascunhos vão junto com a ficha.'
              : `${errors.length} ${errors.length === 1 ? 'item para corrigir' : 'itens para corrigir'} — veja as linhas destacadas.`}
        </p>
      )}
      <div className="flex shrink-0 items-center gap-2">
        {hasUnsavedChanges && !isBusy && (
          <span className="hidden text-xs text-slate-500 lg:inline dark:text-slate-400">Alterações não salvas</span>
        )}
        <div className="grid flex-1 grid-cols-2 gap-2 sm:flex">
          <Button variant="secondary" onClick={onSave} disabled={isBusy || !hasUnsavedChanges}>
            <IconSave size={18} /> {isSaving ? 'Salvando…' : <span>Salvar rascunho</span>}
          </Button>
          <Button onClick={onSubmit} disabled={!isValid || isBusy}>
            <IconSend size={18} />{' '}
            {isSubmitting
              ? 'Enviando…'
              : draftRecordCount === 0
                ? 'Enviar ficha completa'
                : `Enviar ficha e ${draftRecordCount === 1 ? '1 prontuário' : `${draftRecordCount} prontuários`}`}
          </Button>
        </div>
      </div>
    </div>
  )
}
