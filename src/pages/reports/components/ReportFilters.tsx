import { DateField } from '@/components/ui/DateField'
import { Label } from '@/components/ui/Field'
import { SelectMenu } from '@/components/ui/SelectMenu'
import type { Modality } from '@/lib/api/monthlyForms'
import type { ReportFilters as Filters, ReportTab } from '@/lib/api/reports'
import { MODALITIES, MODALITY_LABELS } from '@/lib/monthlyFormLabels'
import { cn } from '@/lib/utils'

interface Props {
  tab: ReportTab
  filters: Filters
  onChange: (patch: Partial<Filters>) => void
}

const presetsFor = (year: string) => [
  { label: 'Ano todo', start: `${year}-01-01`, end: `${year}-12-31` },
  { label: '1º semestre', start: `${year}-01-01`, end: `${year}-06-30` },
  { label: '2º semestre', start: `${year}-07-01`, end: `${year}-12-31` },
]

const chipClass = (active: boolean) =>
  cn(
    'rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-sepa-500',
    active
      ? 'bg-sepa-600 text-white dark:bg-sepa-500'
      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700',
  )

export function ReportFilters({ tab, filters, onChange }: Props) {
  const year = filters.start.slice(0, 4)

  return (
    <div className="flex flex-col gap-4">
      <fieldset className="flex flex-wrap items-center gap-2">
        <legend className="sr-only">Período pronto</legend>
        {presetsFor(year).map((preset) => (
          <button
            key={preset.label}
            type="button"
            aria-pressed={filters.start === preset.start && filters.end === preset.end}
            onClick={() => onChange({ start: preset.start, end: preset.end })}
            className={chipClass(filters.start === preset.start && filters.end === preset.end)}
          >
            {preset.label} de {year}
          </button>
        ))}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="report-start">Início</Label>
          <DateField id="report-start" value={filters.start} max={filters.end} onChange={(start) => onChange({ start })} />
        </div>
        <div>
          <Label htmlFor="report-end">Fim</Label>
          <DateField id="report-end" value={filters.end} min={filters.start} onChange={(end) => onChange({ end })} />
        </div>
        {tab !== 'supervisions' && (
          <SelectMenu<Modality | 'all'>
            label="Modalidade"
            searchable={false}
            value={filters.modality ?? 'all'}
            onChange={(value) => onChange({ modality: value === 'all' ? undefined : value })}
            options={[
              { value: 'all', label: 'Todas as modalidades' },
              ...MODALITIES.map((modality) => ({ value: modality, label: MODALITY_LABELS[modality] })),
            ]}
          />
        )}
      </div>
    </div>
  )
}
