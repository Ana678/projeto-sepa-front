const STORAGE_KEY = 'sepa-person-id'

/**
 * A pessoa escolhida fica na aba (sessionStorage), não no navegador: assim dá para ter
 * o estagiário numa aba e o supervisor em outra sem uma trocar a pessoa da outra.
 * Recarregar a aba mantém a pessoa; uma aba nova pede para escolher de novo.
 */
export function readPersonId(): string | null {
  try {
    const id = sessionStorage.getItem(STORAGE_KEY)
    if (id) return id
    // versão anterior guardava no localStorage: aproveita uma vez e apaga
    const legacy = localStorage.getItem(STORAGE_KEY)
    if (legacy) {
      localStorage.removeItem(STORAGE_KEY)
      sessionStorage.setItem(STORAGE_KEY, legacy)
    }
    return legacy
  } catch {
    return null
  }
}

export function savePersonId(id: string) {
  sessionStorage.setItem(STORAGE_KEY, id)
}

export function clearPersonId() {
  sessionStorage.removeItem(STORAGE_KEY)
}
