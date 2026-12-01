import { queryClient } from '@/lib/api/queryClient'
import { clearPersonId } from './storage'

/** Também limpa o cache, para ninguém ver os dados da pessoa anterior. */
export function endSession() {
  clearPersonId()
  queryClient.clear()
}
