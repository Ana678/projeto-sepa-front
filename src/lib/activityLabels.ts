import type { ActivityCategory } from '@/lib/api/activities'

/** As categorias do relatório (Quadro 13), na ordem em que aparecem no formulário. */
export const ACTIVITY_CATEGORY_LABELS: Record<ActivityCategory, string> = {
  group: 'Grupo',
  workshop: 'Oficina',
  lecture: 'Palestra',
  event: 'Evento',
  supervision: 'Supervisão',
  other: 'Outra',
}

export const ACTIVITY_CATEGORIES = Object.keys(ACTIVITY_CATEGORY_LABELS) as ActivityCategory[]
