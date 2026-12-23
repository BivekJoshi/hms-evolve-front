import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { getLimits, getReport, listWarnings, saveLimits } from '../api/reports.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { hospitalDay, lastDays } from '../utils/hospitalTime.js'
import { useMutationOnce } from './useMutationOnce.js'

/** The earlier report stays on screen while another period loads. Bills and refunds change it from everywhere, so it is always read again. */
export const useReport = (name, params) =>
  useQuery({ queryKey: QUERY_KEYS.report(name, params), queryFn: () => getReport(name, params), placeholderData: keepPreviousData, staleTime: 0 })

export const RECENT_DAYS = 14

/** Income over the last two weeks, today included, for the dashboard. */
export function useRecentIncome() {
  const days = lastDays(hospitalDay(), RECENT_DAYS)
  return useReport('income', { from: days[0], to: days.at(-1) })
}

export const useLimits = ({ enabled }) => useQuery({ queryKey: QUERY_KEYS.limits, queryFn: getLimits, enabled })

export function useSaveLimits() {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn: saveLimits,
    onSuccess: ({ limits }) => {
      queryClient.setQueryData(QUERY_KEYS.limits, limits)
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.warnings })
    },
  })
}

/** Looked up again every minute while the dashboard is open. */
export const useWarnings = ({ enabled }) => useQuery({ queryKey: QUERY_KEYS.warnings, queryFn: listWarnings, staleTime: 0, refetchInterval: 60 * 1000, enabled })
