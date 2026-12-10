import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/icons'
import type { Pendency } from '@/lib/api/clearanceCertificate'
import { EXTERNAL_LINKS } from '@/lib/externalLinks'

const linkClass =
  'inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1.5 text-sm font-medium text-sepa-700 hover:bg-sepa-50 dark:text-sepa-200 dark:hover:bg-sepa-400/15'

interface Props {
  pendency: Pendency
  onResolve: (pendencyId: string) => void
  isResolving: boolean
}

/**
 * Uma pendência do Nada Consta. A de ficha do sistema sai sozinha quando a ficha é validada (o link leva ao painel do mês);
 * a registrada (planilha de anos anteriores ou SigSaúde) o Registro confere e marca como resolvida.
 */
export function PendencyItem({ pendency, onResolve, isResolving }: Props) {
  const [isConfirming, setIsConfirming] = useState(false)
  const isSigsaude = pendency.source === 'sigsaude'
  const recorded = pendency.id !== null

  return (
    <li className="flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50/60 px-3 py-2.5 sm:flex-nowrap dark:border-red-400/20 dark:bg-red-400/10">
      <Icon name={isSigsaude ? 'medical_information' : 'folder_open'} size={20} className="shrink-0 text-red-600 dark:text-red-300" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-slate-900 dark:text-slate-50">{pendency.description}</p>
        <p className="text-xs text-red-700 dark:text-red-300">
          {isSigsaude
            ? `Confira no ${EXTERNAL_LINKS.sigsaude.name} e marque aqui quando estiver resolvida.`
            : recorded
              ? 'Registrada na planilha do ano. Marque aqui quando estiver resolvida.'
              : 'Sai daqui quando o supervisor validar a ficha.'}
        </p>
      </div>

      {!recorded && pendency.reference && (
        <Link to="/registry/dashboard" search={{ month: pendency.reference }} className={linkClass}>
          Ver no painel do mês <Icon name="arrow_forward" size={16} />
        </Link>
      )}
      {isSigsaude && (
        <a href={EXTERNAL_LINKS.sigsaude.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
          Abrir no {EXTERNAL_LINKS.sigsaude.name} <Icon name="open_in_new" size={16} />
          <span className="sr-only">(abre em nova aba)</span>
        </a>
      )}
      {recorded &&
        (isConfirming ? (
          <span className="flex shrink-0 items-center gap-1">
            <Button size="sm" variant="ghost" onClick={() => setIsConfirming(false)} disabled={isResolving}>
              Voltar
            </Button>
            <Button size="sm" onClick={() => pendency.id && onResolve(pendency.id)} disabled={isResolving}>
              {isResolving ? 'Salvando…' : 'Confirmar: está resolvida'}
            </Button>
          </span>
        ) : (
          <Button size="sm" variant="secondary" onClick={() => setIsConfirming(true)}>
            Marcar como resolvida
          </Button>
        ))}
    </li>
  )
}
