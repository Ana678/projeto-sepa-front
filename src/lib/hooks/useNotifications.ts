
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchNotifications, markNotificationAsRead } from '@/lib/api/reminders'

export const notificationKeys = {
  all: ['notifications'] as const,
}

export const notificationsQuery = () =>
  queryOptions({
    queryKey: notificationKeys.all,
    queryFn: fetchNotifications,
  })

export function useNotifications() {
  return useQuery({
    ...notificationsQuery(),
    refetchInterval: 60_000,
  })
}

export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: markNotificationAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all })
    },
  })
}
