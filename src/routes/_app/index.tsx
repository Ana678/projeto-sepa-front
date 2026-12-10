import { createFileRoute, redirect } from '@tanstack/react-router'
import { HOME_PATH } from '@/pages/session/access'

export const Route = createFileRoute('/_app/')({
  beforeLoad: ({ context }) => {
    throw redirect({ to: HOME_PATH[context.person.profile], replace: true })
  },
})
