import { createFileRoute } from '@tanstack/react-router'
import { SelectPersonPage } from '@/pages/session/SelectPersonPage'

export const Route = createFileRoute('/login')({
  component: SelectPersonPage,
})
