import { type ReactNode, useState } from 'react'
import { cn } from '../../lib/utils'
import { Pagination } from './Pagination'

export interface Column<T> {
  key: string
  title: ReactNode
  render: (row: T) => ReactNode
  align?: 'left' | 'right'
}

interface Props<T> {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string
  emptyMessage?: string
  /** Linhas por página; `false` desliga a paginação. Padrão: 10. */
  pageSize?: number | false
  /** No celular: cards (padrão) ou a própria tabela com rolagem horizontal. */
  mobileLayout?: 'cards' | 'table'
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  emptyMessage = 'Nenhum registro.',
  pageSize: initialPageSize = 10,
  mobileLayout = 'cards',
}: Props<T>) {
  const paginated = initialPageSize !== false
  const [pageSize, setPageSize] = useState(initialPageSize || 10)
  const [requestedPage, setPage] = useState(1)

  // se um filtro encolher a lista, a página atual não passa da última
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize))
  const page = Math.min(requestedPage, totalPages)
  const visibleRows = paginated ? rows.slice((page - 1) * pageSize, page * pageSize) : rows

  return (
    <div>
      <ul className={cn('divide-y divide-slate-100 md:hidden dark:divide-slate-800', mobileLayout === 'table' && 'hidden')}>
        {rows.length === 0 && <li className="px-1 py-6 text-center text-sm text-slate-500 dark:text-slate-400">{emptyMessage}</li>}
        {visibleRows.map((row) => {
          const [firstColumn, ...otherColumns] = columns
          return (
            <li key={rowKey(row)} className="relative py-3 text-sm">
              <div className="mb-2">{firstColumn.render(row)}</div>
              <dl className="grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)] gap-x-3 gap-y-1.5">
                {otherColumns.map((column) => {
                  const value = column.render(row)
                  if (value == null || value === '' || value === false) return null
                  return (
                    <div key={column.key} className="contents">
                      <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">{column.title}</dt>
                      <dd className={cn('min-w-0', column.align === 'right' && 'tabular-nums')}>{value}</dd>
                    </div>
                  )
                })}
              </dl>
            </li>
          )
        })}
      </ul>
      <div className={cn('overflow-x-auto', mobileLayout === 'cards' && 'hidden md:block')}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs tracking-wide text-slate-500 dark:text-slate-400 uppercase">
              {columns.map((column) => (
                <th key={column.key} className={cn('px-3 py-2 font-medium', column.align === 'right' && 'text-right')}>
                  {column.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-3 py-6 text-center text-slate-500 dark:text-slate-400">
                  {emptyMessage}
                </td>
              </tr>
            )}
            {visibleRows.map((row) => (
              <tr
                key={rowKey(row)}
                // relative: um link com after:absolute pode cobrir a linha inteira
                className="relative border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/60"
              >
                {columns.map((column) => (
                  <td key={column.key} className={cn('px-3 py-2.5 align-top', column.align === 'right' && 'text-right tabular-nums')}>
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {paginated && rows.length > 0 && (
        <Pagination
          page={page}
          totalItems={rows.length}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size)
            setPage(1)
          }}
        />
      )}
    </div>
  )
}
