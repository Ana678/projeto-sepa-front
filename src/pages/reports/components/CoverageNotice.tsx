import { Alert } from '@/components/ui/Alert'
import type { Coverage } from '@/lib/api/reports'
import { formatDateBR, formatReference } from '@/lib/utils'

/** Avisa até onde os dados chegam, para ninguém tomar um número parcial por fechado. */
export function CoverageNotice({ coverage }: { coverage: Coverage }) {
  const { start, end, lastValidatedReference, pendingForms } = coverage
  const pending =
    pendingForms === 1
      ? ' 1 ficha do período ainda não foi validada e fica de fora.'
      : pendingForms > 1
        ? ` ${pendingForms} fichas do período ainda não foram validadas e ficam de fora.`
        : ''

  return (
    <Alert
      tone={pendingForms > 0 || !lastValidatedReference ? 'warning' : 'info'}
      title={
        lastValidatedReference
          ? `Fichas validadas até ${formatReference(lastValidatedReference)}`
          : 'Ainda não há fichas validadas até o fim do período'
      }
    >
      Os números contam só fichas validadas, de {formatDateBR(start)} a {formatDateBR(end)}.{pending}
    </Alert>
  )
}
