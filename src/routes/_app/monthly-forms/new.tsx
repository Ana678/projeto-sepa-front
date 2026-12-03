import { createFileRoute } from '@tanstack/react-router'
import { monthlyFormQuery, myMonthlyFormsQuery, serviceUsersQuery } from '@/lib/hooks/useMonthlyForms'
import { FillMonthlyFormError, FillMonthlyFormPage } from '@/pages/monthly-forms/FillMonthlyFormPage'

interface FillFormSearch {
  /** Id do vínculo. Sem ele: o único vínculo ativo, ou a escolha entre eles para quem tem duplo vínculo. */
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
    const activeLinks = mine.links.filter((link) => link.active)
    // com dois vínculos ativos não dá para adivinhar: a página pede a escolha
    const linkId = deps.link ?? (activeLinks.length === 1 ? activeLinks[0].id : null)
    const reference = deps.reference ?? mine.currentReference
    if (linkId) {
      await Promise.all([
        // o back responde 400 se o vínculo não estava ativo no mês: cai no errorComponent
        context.queryClient.ensureQueryData(monthlyFormQuery(linkId, reference)),
        context.queryClient.prefetchQuery(serviceUsersQuery()),
      ])
    }
    return { linkId, reference }
  },
  component: FillFormRoute,
  errorComponent: FillMonthlyFormError,
})

function FillFormRoute() {
  const { linkId, reference } = Route.useLoaderData()
  return <FillMonthlyFormPage linkId={linkId} reference={reference} />
}
