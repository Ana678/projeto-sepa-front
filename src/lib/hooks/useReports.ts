import { queryOptions } from '@tanstack/react-query'
import { reportKeys } from '@/lib/api/queryKeys'
import { fetchInteractionsReport, fetchManagementReport, fetchSupervisionsReport, type ReportFilters } from '@/lib/api/reports'

export const managementReportQuery = (filters: ReportFilters) =>
  queryOptions({ queryKey: reportKeys.detail('management', filters), queryFn: () => fetchManagementReport(filters) })

export const interactionsReportQuery = (filters: ReportFilters) =>
  queryOptions({ queryKey: reportKeys.detail('interactions', filters), queryFn: () => fetchInteractionsReport(filters) })

/** Supervisões não filtram por modalidade: a chave ignora o filtro para não buscar de novo à toa. */
export const supervisionsReportQuery = ({ start, end }: ReportFilters) =>
  queryOptions({ queryKey: reportKeys.detail('supervisions', { start, end }), queryFn: () => fetchSupervisionsReport({ start, end }) })
