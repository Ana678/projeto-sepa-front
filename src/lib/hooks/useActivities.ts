import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import { type ActivityInput, type ActivityPeriod, createActivity, fetchActivities, fetchActivityOptions } from '@/lib/api/activities'
import { activityKeys, reportKeys } from '@/lib/api/queryKeys'

export const activitiesQuery = (period: ActivityPeriod) =>
  queryOptions({
    queryKey: activityKeys.list(period),
    queryFn: () => fetchActivities(period),
  })

export const activityOptionsQuery = () =>
  queryOptions({
    queryKey: activityKeys.options(),
    queryFn: fetchActivityOptions,
    staleTime: 5 * 60_000,
  })

export function useActivities(period: ActivityPeriod) {
  return useSuspenseQuery(activitiesQuery(period)).data
}

export function useActivityOptions() {
  return useSuspenseQuery(activityOptionsQuery()).data
}

/** Uma atividade nova muda a lista e os relatórios. */
export function useCreateActivity() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: ActivityInput) => createActivity(input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: activityKeys.all }),
        queryClient.invalidateQueries({ queryKey: reportKeys.all }),
      ]),
  })
}
