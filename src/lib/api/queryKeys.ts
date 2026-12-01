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

export const serviceUserKeys = {
  all: ['service-users'] as const,
}
