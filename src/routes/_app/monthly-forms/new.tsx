import { createFileRoute } from '@tanstack/react-router'
import { monthlyFormQuery, myMonthlyFormsQuery, serviceUsersQuery } from '@/lib/hooks/useMonthlyForms'
import { FillMonthlyFormPage } from '@/pages/monthly-forms/FillMonthlyFormPage'

interface FillFormSearch {
  /** Id do vínculo. Padrão: o primeiro vínculo da pessoa (a escolha entre dois vem na S1 007). */
  link?: string
  /** "yyyy-MM". Padrão: o mês corrente informado pelo back. */
  reference?: string
}

export const Route = createFileRoute('/_app/monthly-forms/new')({
  validateSearch: (search: Record<string, unknown>): FillFormSearch => ({
    link: typeof search.link === 'string' ? search.link : undefined,
    reference: typeof search.reference === 'string' && /^\d{4}-\d{2}$/.test(search.reference) ? search.reference : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ context, deps }) => {
    const mine = await context.queryClient.ensureQueryData(myMonthlyFormsQuery())
    const linkId = deps.link ?? mine.links[0]?.id ?? null
    const reference = deps.reference ?? mine.currentReference
    if (linkId) {
      await Promise.all([
        context.queryClient.ensureQueryData(monthlyFormQuery(linkId, reference)),
        context.queryClient.prefetchQuery(serviceUsersQuery()),
      ])
    }
    return { linkId, reference }
  },
  component: FillFormRoute,
})

function FillFormRoute() {
  const { linkId, reference } = Route.useLoaderData()
  return <FillMonthlyFormPage linkId={linkId} reference={reference} />
}
