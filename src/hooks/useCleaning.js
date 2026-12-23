import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { askCleaning, changeCleaning, getCleaningPlaces, listCleaned, listCleaning } from '../api/cleaning.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

/** Kept current while it is on screen: patients leave beds all day. */
export const useCleaning = () => useQuery({ queryKey: QUERY_KEYS.cleaning, queryFn: listCleaning, staleTime: 0, refetchInterval: 60 * 1000 })
export const useCleaned = (params, { enabled = true } = {}) =>
  useQuery({ queryKey: QUERY_KEYS.cleaned(params), queryFn: () => listCleaned(params), placeholderData: keepPreviousData, enabled })
export const useCleaningPlaces = ({ enabled = true } = {}) => useQuery({ queryKey: QUERY_KEYS.cleaningPlaces, queryFn: getCleaningPlaces, enabled })

function useCleaningChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ wards }) => {
      queryClient.setQueryData(QUERY_KEYS.cleaning, wards)
      for (const queryKey of [['cleaning', 'closed'], QUERY_KEYS.wards]) queryClient.invalidateQueries({ queryKey })
    },
    onError: (error) => {
      if (error.status === 409 || error.status === 404) queryClient.invalidateQueries({ queryKey: QUERY_KEYS.cleaning })
    },
  })
}

export const useAskCleaning = () => useCleaningChange(askCleaning)
export const useChangeCleaning = () => useCleaningChange(changeCleaning)
