import { useCurrentPerson } from './useSession'

export function useProfile() {
  const person = useCurrentPerson()
  return { profile: person.profile, person }
}
