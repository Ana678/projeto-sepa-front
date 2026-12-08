import { useMutation, useQueryClient } from '@tanstack/react-query'
import { registryPanelKeys, reviewKeys } from '@/lib/api/queryKeys'
import { type SendRemindersInput, sendReminders } from '@/lib/api/reminders'

export function useSendReminders() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: SendRemindersInput) => sendReminders(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: registryPanelKeys.all })
      queryClient.invalidateQueries({ queryKey: reviewKeys.queue() })
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })
}
