const STORAGE_KEY = 'sepa-person-id'

export function readPersonId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function savePersonId(id: string) {
  localStorage.setItem(STORAGE_KEY, id)
}

export function clearPersonId() {
  localStorage.removeItem(STORAGE_KEY)
}
