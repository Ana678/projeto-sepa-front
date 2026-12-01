import { createFileRoute, redirect } from '@tanstack/react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { ApiError } from '@/lib/api/errors'
import type { Person } from '@/lib/api/session'
import { currentPersonQuery } from '@/lib/hooks/useSession'
import { canAccess } from '@/pages/session/access'
import { endSession } from '@/pages/session/endSession'
import { readPersonId } from '@/pages/session/storage'

export const Route = createFileRoute('/_app')({
  beforeLoad: async ({ context, location }) => {
    if (!readPersonId()) throw redirect({ to: '/login' })

    let person: Person
    try {
      person = await context.queryClient.ensureQueryData(currentPersonQuery())
    } catch (error) {
      // o back não reconhece mais a pessoa (ex.: banco recriado): escolher de novo
      if (error instanceof ApiError && error.status === 401) {
        endSession()
        throw redirect({ to: '/login' })
      }
      throw error
    }

    if (!canAccess(person.profile, location.pathname)) {
      throw redirect({ to: '/', replace: true })
    }
    return { person }
  },
  component: AppLayout,
  errorComponent: ({ error, reset }) => (
    <div className="mx-auto max-w-lg space-y-4 p-8">
      <Alert tone="error" title="Não foi possível carregar o sistema">
        {error instanceof ApiError && error.isNetworkError
          ? 'A API não respondeu. Confira se o back está rodando.'
          : error instanceof Error
            ? error.message
            : 'Erro inesperado.'}
      </Alert>
      <Button onClick={reset}>Tentar de novo</Button>
    </div>
  ),
})
