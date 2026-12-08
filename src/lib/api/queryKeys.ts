export const sessionKeys = {
  all: ['session'] as const,
  current: () => [...sessionKeys.all, 'current'] as const,
  people: () => [...sessionKeys.all, 'people'] as const,
}

export const monthlyFormKeys = {
  all: ['monthly-forms'] as const,
  me: () => [...monthlyFormKeys.all, 'me'] as const,
  detail: (linkId: string, reference: string) => [...monthlyFormKeys.all, 'detail', linkId, reference] as const,
}

export const reviewKeys = {
  all: ['review'] as const,
  queue: () => [...reviewKeys.all, 'queue'] as const,
  form: (id: string) => [...reviewKeys.all, 'form', id] as const,
}

export const serviceUserKeys = {
  all: ['service-users'] as const,
}

export const reportKeys = {
  all: ['reports'] as const,
  detail: (tab: string, filters: object) => [...reportKeys.all, tab, filters] as const,
}
