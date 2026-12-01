import { createRouter } from '@tanstack/react-router'
import { setOnSessionLost } from '@/lib/api/http'
import { queryClient } from '@/lib/api/queryClient'
import { endSession } from '@/pages/session/endSession'
import { routeTree } from '@/routeTree.gen'

export const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  scrollRestoration: true,
})

// o back não reconhece mais a pessoa: volta para a tela de entrada
setOnSessionLost(() => {
  endSession()
  if (router.state.location.pathname !== '/login') router.navigate({ to: '/login' })
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
