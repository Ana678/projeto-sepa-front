import { createFileRoute } from '@tanstack/react-router'
import type { ActivityPeriod } from '@/lib/api/activities'
import { activitiesQuery, activityOptionsQuery } from '@/lib/hooks/useActivities'
import { localToday } from '@/lib/utils'
import { GroupActivitiesPage } from '@/pages/group-activities/GroupActivitiesPage'

type ActivitiesSearch = Partial<ActivityPeriod>

const isDate = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)

/** Sem período na URL: do começo do ano até hoje. */
function resolve(search: ActivitiesSearch): ActivityPeriod {
  const today = localToday()
  return { start: search.start ?? `${today.slice(0, 4)}-01-01`, end: search.end ?? today }
}

export const Route = createFileRoute('/_app/registry/group-activities')({
  validateSearch: (search: Record<string, unknown>): ActivitiesSearch => ({
    start: isDate(search.start) ? search.start : undefined,
    end: isDate(search.end) ? search.end : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) =>
    Promise.all([
      context.queryClient.ensureQueryData(activitiesQuery(resolve(deps))),
      context.queryClient.ensureQueryData(activityOptionsQuery()),
    ]),
  component: GroupActivitiesRoute,
})

function GroupActivitiesRoute() {
  const navigate = Route.useNavigate()
  return (
    <GroupActivitiesPage
      period={resolve(Route.useSearch())}
      onPeriodChange={(patch) => navigate({ search: (previous) => ({ ...previous, ...patch }), replace: true })}
    />
  )
}
