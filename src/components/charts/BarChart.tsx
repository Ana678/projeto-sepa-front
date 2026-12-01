import { useState } from 'react'

interface BarItem {
  label: string
  value: number
}

interface Props {
  data: BarItem[]
  unit: string
  showPercent?: boolean
}

const numberFormat = new Intl.NumberFormat('pt-BR')

export function BarChart({ data, unit, showPercent = false }: Props) {
  const [activeLabel, setActiveLabel] = useState<string | null>(null)
  const maxValue = Math.max(...data.map((item) => item.value), 1)
  const total = data.reduce((sum, item) => sum + item.value, 0)

  return (
    <ul className="space-y-2.5">
      {data.map((item) => {
        const percent = total ? (item.value / total) * 100 : 0
        return (
          <li
            key={item.label}
            className="group relative grid grid-cols-[1fr_5.5rem] items-center gap-x-3 gap-y-1 rounded-md py-0.5 sm:grid-cols-[11.5rem_1fr_5.5rem]"
            onMouseEnter={() => setActiveLabel(item.label)}
            onMouseLeave={() => setActiveLabel(null)}
          >
            <span className="col-span-2 truncate text-sm text-slate-600 sm:col-span-1 dark:text-slate-300">{item.label}</span>
            <span className="relative h-5">
              <span
                className="absolute inset-y-0 left-0 rounded-r-sm bg-sepa-600 transition-opacity group-hover:bg-sepa-700 dark:bg-sepa-400 dark:group-hover:bg-sepa-300"
                style={{
                  width: `${Math.max((item.value / maxValue) * 100, 0.8)}%`,
                  opacity: activeLabel && activeLabel !== item.label ? 0.45 : 1,
                }}
              />
            </span>
            <span className="text-right text-sm font-medium text-slate-800 dark:text-slate-100 tabular-nums">
              {numberFormat.format(item.value)}
              {showPercent && <span className="ml-1 text-xs font-normal text-slate-500 dark:text-slate-400">{percent.toFixed(1)}%</span>}
            </span>
            {activeLabel === item.label && (
              <span className="pointer-events-none absolute -top-9 left-0 z-10 max-sm:hidden sm:left-36 rounded-md bg-slate-900 dark:bg-slate-700 px-2.5 py-1 text-xs whitespace-nowrap text-white shadow">
                {item.label}: <strong>{numberFormat.format(item.value)}</strong> {unit} ({percent.toFixed(1)}%)
              </span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
