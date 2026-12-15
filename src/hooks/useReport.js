import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getReport } from '../api/reports.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'

/** The earlier report stays on screen while another period loads. */
export const useReport = (name, params) =>
  useQuery({ queryKey: QUERY_KEYS.report(name, params), queryFn: () => getReport(name, params), placeholderData: keepPreviousData })
