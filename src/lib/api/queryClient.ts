import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './errors'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // voltar para a aba busca de novo: o que outra pessoa fez (enviar, validar) aparece sem recarregar
      refetchOnWindowFocus: true,
      // repetir um 4xx não adianta; só falhas de servidor/rede são repetidas
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.isClientError) return false
        return failureCount < 2
      },
    },
    mutations: { retry: false },
  },
})

// todo erro de query/mutation chega como ApiError (ver o interceptor em http.ts)
declare module '@tanstack/react-query' {
  interface Register {
    defaultError: ApiError
  }
}
