import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { reviewKeys } from '@/lib/api/queryKeys'
import { fetchReviewForm, fetchReviewQueue, type ReturnFormInput, type ReviewForm, returnForm, validateForm } from '@/lib/api/review'

export const reviewQueueQuery = () =>
  queryOptions({
    queryKey: reviewKeys.queue(),
    queryFn: fetchReviewQueue,
  })

export const reviewFormQuery = (id: string) =>
  queryOptions({
    queryKey: reviewKeys.form(id),
    queryFn: () => fetchReviewForm(id),
  })

export function useReviewQueue() {
  return useSuspenseQuery(reviewQueueQuery()).data
}

export function useReviewForm(id: string) {
  return useSuspenseQuery(reviewFormQuery(id)).data
}

function useUpdateReviewCache(id: string) {
  const queryClient = useQueryClient()
  return (reviewed: ReviewForm) => {
    queryClient.setQueryData(reviewKeys.form(id), reviewed)
    queryClient.invalidateQueries({ queryKey: reviewKeys.queue() })
  }
}

export function useValidateForm(id: string) {
  const updateCache = useUpdateReviewCache(id)
  return useMutation({ mutationFn: () => validateForm(id), onSuccess: updateCache })
}

export function useReturnForm(id: string) {
  const updateCache = useUpdateReviewCache(id)
  return useMutation({ mutationFn: (input: ReturnFormInput) => returnForm(id, input), onSuccess: updateCache })
}
