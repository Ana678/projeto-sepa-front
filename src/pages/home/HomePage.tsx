import { PageHeader } from '@/components/ui/PageHeader'
import { useProfile } from '@/lib/hooks/useProfile'
import { PROFILE_LABELS } from '@/lib/profiles'
import { firstName } from '@/lib/utils'

export function HomePage() {
  const { person, profile } = useProfile()
  return <PageHeader title={`Olá, ${firstName(person.name)}`} subtitle={PROFILE_LABELS[profile]} />
}
