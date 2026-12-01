import { createFileRoute } from '@tanstack/react-router'
import { myMonthlyFormsQuery } from '@/lib/hooks/useMonthlyForms'
import { MyMonthlyFormsPage } from '@/pages/monthly-forms/MyMonthlyFormsPage'

export const Route = createFileRoute('/_app/monthly-forms/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(myMonthlyFormsQuery()),
  component: MyMonthlyFormsPage,
})
