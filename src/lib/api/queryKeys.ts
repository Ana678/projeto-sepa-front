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
  cases: () => [...serviceUserKeys.all, 'cases'] as const,
  history: (id: string) => [...serviceUserKeys.all, 'history', id] as const,
}

export const registryPanelKeys = {
  all: ['registry-panel'] as const,
  month: (reference: string) => [...registryPanelKeys.all, reference] as const,
}

export const notificationKeys = {
  all: ['notifications'] as const,
}

export const reportKeys = {
  all: ['reports'] as const,
  detail: (tab: string, filters: object) => [...reportKeys.all, tab, filters] as const,
}

export const activityKeys = {
  all: ['activities'] as const,
  list: (period: object) => [...activityKeys.all, 'list', period] as const,
  options: () => [...activityKeys.all, 'options'] as const,
}

export const clearanceKeys = {
  all: ['clearance'] as const,
  list: () => [...clearanceKeys.all, 'list'] as const,
}
