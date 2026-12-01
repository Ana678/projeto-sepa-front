import { cn, visiblePages } from '../../lib/utils'
import { Icon } from './icons'
import { SelectMenu } from './SelectMenu'

interface Props {
  page: number
  totalItems: number
  pageSize: number
  pageSizeOptions?: number[]
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

const pageButton =
  'flex size-8 items-center justify-center rounded-lg text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 disabled:pointer-events-none disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800'

export function Pagination({ page, totalItems, pageSize, pageSizeOptions = [5, 10, 25, 50], onPageChange, onPageSizeChange }: Props) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const first = totalItems === 0 ? 0 : (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, totalItems)

  return (
    <nav
      aria-label="Paginação"
      className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-3 pt-4 dark:border-slate-800"
    >
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Mostrando{' '}
        <strong className="font-semibold text-slate-800 tabular-nums dark:text-slate-100">
          {first}–{last}
        </strong>{' '}
        de <strong className="font-semibold text-slate-800 tabular-nums dark:text-slate-100">{totalItems}</strong>
      </p>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <span className="max-sm:hidden">Linhas por página</span>
          <SelectMenu
            ariaLabel="Linhas por página"
            size="sm"
            className="w-20"
            value={String(pageSize)}
            onChange={(value) => onPageSizeChange(Number(value))}
            options={pageSizeOptions.map((n) => ({ value: String(n), label: String(n) }))}
          />
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            className={cn(pageButton, 'max-sm:hidden')}
            onClick={() => onPageChange(1)}
            disabled={page === 1}
            aria-label="Primeira página"
          >
            <Icon name="first_page" size={20} />
          </button>
          <button
            type="button"
            className={pageButton}
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            aria-label="Página anterior"
          >
            <Icon name="chevron_left" size={20} />
          </button>
          {visiblePages(page, totalPages).map((item) =>
            typeof item === 'string' ? (
              <span key={item} className="flex size-8 items-center justify-center text-sm text-slate-400">
                …
              </span>
            ) : (
              <button
                type="button"
                key={item}
                onClick={() => onPageChange(item)}
                aria-current={item === page ? 'page' : undefined}
                className={cn(
                  pageButton,
                  'tabular-nums',
                  item === page && 'bg-sepa-600 text-white hover:bg-sepa-700 dark:bg-sepa-500 dark:text-white dark:hover:bg-sepa-400',
                )}
              >
                {item}
              </button>
            ),
          )}
          <button
            type="button"
            className={pageButton}
            onClick={() => onPageChange(page + 1)}
            disabled={page === totalPages}
            aria-label="Próxima página"
          >
            <Icon name="chevron_right" size={20} />
          </button>
          <button
            type="button"
            className={cn(pageButton, 'max-sm:hidden')}
            onClick={() => onPageChange(totalPages)}
            disabled={page === totalPages}
            aria-label="Última página"
          >
            <Icon name="last_page" size={20} />
          </button>
        </div>
      </div>
    </nav>
  )
}
