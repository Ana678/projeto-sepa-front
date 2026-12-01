import { createFileRoute } from '@tanstack/react-router'
import { reviewFormQuery } from '@/lib/hooks/useReview'
import { ReviewFormPage } from '@/pages/review/ReviewFormPage'

export const Route = createFileRoute('/_app/review/forms/$formId')({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(reviewFormQuery(params.formId)),
  component: ReviewFormRoute,
})

function ReviewFormRoute() {
  const { formId } = Route.useParams()
  return <ReviewFormPage formId={formId} />
}
