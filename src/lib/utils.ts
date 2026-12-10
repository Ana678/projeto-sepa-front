export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function withoutTitle(name: string): string {
  return name.replace(/^(Profa?\.)\s*/, '')
}

export function firstName(name: string): string {
  return withoutTitle(name).split(' ')[0]
}

export function initials(name: string): string {
  const parts = withoutTitle(name).split(' ')
  return (parts[0][0] + (parts.at(-1)?.[0] ?? '')).toUpperCase()
}

/** Minúsculas e sem acentos, para busca ("lucia" encontra "Lúcia"). */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

export function formatDateBR(iso: string): string {
  const [year, month, day] = iso.split('-')
  return `${day}/${month}/${year}`
}

export type PageGap = 'gap-start' | 'gap-end'

/** Páginas visíveis com reticências: 1 … 4 5 [6] 7 8 … 12 */
export function visiblePages(current: number, total: number): (number | PageGap)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const middle = [current - 1, current, current + 1].filter((page) => page > 1 && page < total)
  const pages: (number | PageGap)[] = [1]
  if (middle[0] > 2) pages.push('gap-start')
  pages.push(...middle)
  if (middle[middle.length - 1] < total - 1) pages.push('gap-end')
  pages.push(total)
  return pages
}

const MONTH_NAMES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]

/** Hoje no fuso local do navegador (toISOString() usa UTC: depois das 21h em Natal já seria amanhã). */
export function localToday(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function formatReference(reference: string): string {
  const [year, month] = reference.split('-').map(Number)
  return `${MONTH_NAMES[month - 1]}/${year}`
}

export function monthName(reference: string): string {
  return MONTH_NAMES[Number(reference.split('-')[1]) - 1]
}

export function formatDayMonth(iso: string): string {
  const [, month, day] = iso.split('-')
  return `${day}/${month}`
}

export function monthBounds(reference: string): { first: string; last: string } {
  const [year, month] = reference.split('-').map(Number)
  const lastDay = new Date(year, month, 0).getDate()
  return { first: `${reference}-01`, last: `${reference}-${String(lastDay).padStart(2, '0')}` }
}

/** "09/12/2026 14:32". O back manda LocalDateTime sem fuso (hora de Natal); sem hora, fica só a data. */
export function formatDateTimeBR(isoDateTime: string): string {
  const date = formatDateBR(isoDateTime.slice(0, 10))
  const time = isoDateTime.slice(11, 16)
  return /^\d{2}:\d{2}$/.test(time) ? `${date} ${time}` : date
}
