import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Field,
  Label,
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from '@headlessui/react'
import { useState } from 'react'
import { cn, normalizeText } from '../../lib/utils'
import { Icon, type IconComponent } from './icons'

export type OptionTone = 'neutral' | 'info' | 'warning' | 'success'

export interface SelectOption<T extends string = string> {
  value: T
  label: string
  description?: string
  icon?: IconComponent
  tone?: OptionTone
}

interface Props<T extends string> {
  value: T
  onChange: (value: T) => void
  options: SelectOption<T>[]
  label?: string
  ariaLabel?: string
  placeholder?: string
  size?: 'sm' | 'md'
  className?: string
  disabled?: boolean
  /** Busca digitando. Padrão: ligada quando há mais de SEARCH_THRESHOLD opções. */
  searchable?: boolean
}

export const SEARCH_THRESHOLD = 5

const BUTTON_TONES: Record<OptionTone, string> = {
  neutral: '',
  info: 'border-sepa-300 bg-sepa-50 text-sepa-800 dark:border-sepa-300/30 dark:bg-sepa-300/10 dark:text-sepa-100',
  warning: 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200',
  success: 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-200',
}

const DOT_TONES: Record<OptionTone, string> = {
  neutral: 'bg-slate-300 dark:bg-slate-600',
  info: 'bg-sepa-500 dark:bg-sepa-300',
  warning: 'bg-amber-500 dark:bg-amber-400',
  success: 'bg-emerald-500 dark:bg-emerald-400',
}

/** Select do app, no lugar do <select> nativo. Listas longas viram Combobox com busca (ignora acentos e maiúsculas). */
export function SelectMenu<T extends string>(props: Props<T>) {
  const searchable = props.searchable ?? props.options.length > SEARCH_THRESHOLD
  return searchable ? <SearchableSelect {...props} /> : <PlainSelect {...props} />
}

function PlainSelect<T extends string>({
  value,
  onChange,
  options,
  label,
  ariaLabel,
  placeholder = 'Selecione…',
  size = 'md',
  className,
  disabled,
}: Props<T>) {
  const selected = options.find((option) => option.value === value)
  const tone = selected?.tone ?? 'neutral'
  const usesTone = options.some((option) => option.tone)

  return (
    <Field className={className} disabled={disabled}>
      {label && <Label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">{label}</Label>}
      <Listbox value={value} onChange={onChange}>
        <ListboxButton
          aria-label={label ? undefined : ariaLabel}
          className={cn(
            'group flex w-full items-center gap-2 rounded-lg border text-left transition-colors focus:outline-none data-focus:ring-2 data-focus:ring-sepa-200 dark:data-focus:ring-sepa-800 data-disabled:cursor-not-allowed data-disabled:opacity-60',
            size === 'sm' ? 'px-2.5 py-1.5 text-sm' : 'px-3 py-2 text-sm',
            tone === 'neutral'
              ? 'border-slate-300 bg-white text-slate-900 hover:border-slate-400 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-500'
              : BUTTON_TONES[tone],
            'data-open:border-sepa-500 dark:data-open:border-sepa-400',
          )}
        >
          {selected?.icon ? (
            <selected.icon size={18} className="opacity-80" />
          ) : (
            usesTone && selected && <span className={cn('size-2 shrink-0 rounded-full', DOT_TONES[tone])} />
          )}
          <span className={cn('min-w-0 flex-1 truncate', !selected && 'text-slate-400 dark:text-slate-500')}>
            {selected?.label ?? placeholder}
          </span>
          <Icon
            name="keyboard_arrow_down"
            size={20}
            className="text-slate-400 transition-transform group-data-open:rotate-180 dark:text-slate-500"
          />
        </ListboxButton>

        <ListboxOptions
          anchor={{ to: 'bottom start', gap: 6 }}
          transition
          className="z-50 max-h-72 w-(--button-width) overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg ring-1 ring-black/5 transition duration-100 ease-out [--anchor-max-height:18rem] focus:outline-none data-closed:scale-95 data-closed:opacity-0 dark:border-slate-700 dark:bg-slate-900 dark:ring-white/5"
        >
          {options.map((option) => (
            <ListboxOption
              key={option.value}
              value={option.value}
              className="group flex cursor-pointer items-start gap-2.5 rounded-lg px-2.5 py-2 text-sm text-slate-700 select-none data-focus:bg-sepa-50 data-focus:text-sepa-900 data-selected:font-medium dark:text-slate-200 dark:data-focus:bg-sepa-900/50 dark:data-focus:text-white"
            >
              {option.icon ? (
                <option.icon
                  size={18}
                  className="mt-px text-slate-400 group-data-focus:text-sepa-600 dark:group-data-focus:text-sepa-200"
                />
              ) : (
                usesTone && <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', DOT_TONES[option.tone ?? 'neutral'])} />
              )}
              <span className="min-w-0 flex-1">
                <span className="block">{option.label}</span>
                {option.description && (
                  <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">{option.description}</span>
                )}
              </span>
              <Icon name="check" size={18} className="invisible mt-px text-sepa-600 group-data-selected:visible dark:text-sepa-300" />
            </ListboxOption>
          ))}
        </ListboxOptions>
      </Listbox>
    </Field>
  )
}

function SearchableSelect<T extends string>({
  value,
  onChange,
  options,
  label,
  ariaLabel,
  placeholder = 'Selecione…',
  size = 'md',
  className,
  disabled,
}: Props<T>) {
  const [query, setQuery] = useState('')
  const selected = options.find((option) => option.value === value)
  const tone = selected?.tone ?? 'neutral'
  const usesTone = options.some((option) => option.tone)
  const term = normalizeText(query.trim())
  const filtered = term ? options.filter((option) => normalizeText(`${option.label} ${option.description ?? ''}`).includes(term)) : options

  return (
    <Field className={className} disabled={disabled}>
      {label && <Label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">{label}</Label>}
      <Combobox
        value={value}
        onChange={(next: T | null) => {
          if (next !== null) onChange(next)
        }}
        onClose={() => setQuery('')}
        immediate
      >
        {/* o input ocupa o campo todo, para a lista ancorada nele ter a mesma largura e borda esquerda */}
        <div className="relative">
          {selected?.icon ? (
            <selected.icon size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 opacity-80" />
          ) : (
            usesTone &&
            selected && (
              <span className={cn('pointer-events-none absolute top-1/2 left-3 size-2 -translate-y-1/2 rounded-full', DOT_TONES[tone])} />
            )
          )}
          <ComboboxInput
            aria-label={label ? undefined : ariaLabel}
            className={cn(
              'w-full rounded-lg border pr-9 text-sm transition-colors placeholder:text-slate-400 focus:outline-none data-focus:ring-2 data-focus:ring-sepa-200 data-disabled:cursor-not-allowed data-disabled:opacity-60 data-open:border-sepa-500 dark:placeholder:text-slate-500 dark:data-focus:ring-sepa-800 dark:data-open:border-sepa-400',
              size === 'sm' ? 'py-1.5' : 'py-2',
              selected?.icon || (usesTone && selected) ? 'pl-9' : size === 'sm' ? 'pl-2.5' : 'pl-3',
              tone === 'neutral'
                ? 'border-slate-300 bg-white text-slate-900 hover:border-slate-400 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-500'
                : BUTTON_TONES[tone],
            )}
            placeholder={selected ? selected.label : placeholder}
            displayValue={(current: T | null) => options.find((option) => option.value === current)?.label ?? ''}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
          />
          <ComboboxButton className="group absolute inset-y-0 right-0 flex items-center pr-2" aria-label="Abrir opções">
            <Icon
              name="keyboard_arrow_down"
              size={20}
              className="text-slate-400 transition-transform group-data-open:rotate-180 dark:text-slate-500"
            />
          </ComboboxButton>
        </div>

        <ComboboxOptions
          anchor={{ to: 'bottom start', gap: 6 }}
          transition
          className="z-50 max-h-72 w-(--input-width) overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg ring-1 ring-black/5 transition duration-100 ease-out [--anchor-max-height:18rem] empty:invisible focus:outline-none data-closed:scale-95 data-closed:opacity-0 dark:border-slate-700 dark:bg-slate-900 dark:ring-white/5"
        >
          {filtered.length === 0 && (
            <p className="px-2.5 py-2 text-sm text-slate-500 dark:text-slate-400">Nenhum resultado para “{query}”.</p>
          )}
          {filtered.map((option) => (
            <ComboboxOption
              key={option.value}
              value={option.value}
              className="group flex cursor-pointer items-start gap-2.5 rounded-lg px-2.5 py-2 text-sm text-slate-700 select-none data-focus:bg-sepa-50 data-focus:text-sepa-900 data-selected:font-medium dark:text-slate-200 dark:data-focus:bg-sepa-900/50 dark:data-focus:text-white"
            >
              {option.icon ? (
                <option.icon
                  size={18}
                  className="mt-px text-slate-400 group-data-focus:text-sepa-600 dark:group-data-focus:text-sepa-200"
                />
              ) : (
                usesTone && <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', DOT_TONES[option.tone ?? 'neutral'])} />
              )}
              <span className="min-w-0 flex-1">
                <span className="block">{option.label}</span>
                {option.description && (
                  <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">{option.description}</span>
                )}
              </span>
              <Icon name="check" size={18} className="invisible mt-px text-sepa-600 group-data-selected:visible dark:text-sepa-300" />
            </ComboboxOption>
          ))}
        </ComboboxOptions>
      </Combobox>
    </Field>
  )
}
