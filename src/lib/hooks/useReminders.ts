
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { sendReminders, type SendRemindersInput } from '@/lib/api/reminders'
import { registryPanelKeys, reviewKeys } from '@/lib/api/queryKeys'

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
