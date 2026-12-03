import { createFileRoute } from '@tanstack/react-router'
import { reviewQueueQuery } from '@/lib/hooks/useReview'
import { ReviewQueuePage } from '@/pages/review/ReviewQueuePage'

export const Route = createFileRoute('/_app/review/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(reviewQueueQuery()),
  component: ReviewQueuePage,
})
