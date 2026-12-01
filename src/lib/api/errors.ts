import { isAxiosError } from 'axios'

/** Corpo de erro do Spring (ProblemDetail ou o JSON de /error). */
export interface SpringErrorBody {
  status?: number
  error?: string
  title?: string
  message?: string
  detail?: string
  path?: string
  instance?: string
  [field: string]: unknown
}

export class ApiError extends Error {
  readonly status: number | null
  readonly body: SpringErrorBody | null

  constructor(message: string, status: number | null, body: SpringErrorBody | null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }

  /** Sem resposta do servidor (back fora do ar, rede, timeout). */
  get isNetworkError() {
    return this.status === null
  }

  get isClientError() {
    return this.status !== null && this.status >= 400 && this.status < 500
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  if (isAxiosError<SpringErrorBody>(error)) {
    const status = error.response?.status ?? null
    const body = error.response?.data && typeof error.response.data === 'object' ? error.response.data : null
    const message =
      body?.detail ??
      body?.message ??
      body?.title ??
      body?.error ??
      (status === null ? 'Não foi possível falar com o servidor.' : `Erro ${status} na requisição.`)
    return new ApiError(message, status, body)
  }
  return new ApiError(error instanceof Error ? error.message : 'Erro inesperado.', null, null)
}
