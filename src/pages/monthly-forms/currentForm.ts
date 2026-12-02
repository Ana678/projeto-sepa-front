import type { FormSummary } from '@/lib/api/monthlyForms'

export const primaryLinkClass = 'rounded-lg bg-sepa-600 px-4 py-2 text-sm font-medium text-white hover:bg-sepa-700'

/** Ficha do mês que ainda aceita edição (não iniciada, rascunho ou devolvida). */
export function isFormOpen(form: FormSummary | null): boolean {
  return !form || form.status === 'draft' || form.status === 'returned'
}

/** Verbo do botão que abre a ficha do mês. */
export function formActionLabel(form: FormSummary | null): string {
  if (!form) return 'Preencher'
  return isFormOpen(form) ? 'Continuar' : 'Ver'
}
