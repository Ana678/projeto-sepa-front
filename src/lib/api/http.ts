import axios from 'axios'
import { readPersonId } from '@/pages/session/storage'
import { toApiError } from './errors'

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})

export const PERSON_HEADER = 'X-Pessoa-Id'

let onSessionLost: (() => void) | null = null

/** Chamado quando o back não reconhece mais a pessoa (401): volta para a tela de entrada. */
export function setOnSessionLost(callback: () => void) {
  onSessionLost = callback
}

http.interceptors.request.use((config) => {
  const personId = readPersonId()
  if (personId) config.headers.set(PERSON_HEADER, personId)
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = toApiError(error)
    if (apiError.status === 401) onSessionLost?.()
    return Promise.reject(apiError)
  },
)
