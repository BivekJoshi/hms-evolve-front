import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { createMealTime, getKitchenList, listMealTimes, markMeals, takeBackMeal, updateMealTime } from '../api/meals.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

/** Read afresh and kept current: a diet can change just before the meal. */
export const useKitchenList = (params) =>
  useQuery({ queryKey: QUERY_KEYS.kitchenList(params), queryFn: () => getKitchenList(params), placeholderData: keepPreviousData, staleTime: 0, refetchInterval: 60 * 1000 })

const LISTS = { queryKey: ['meals', 'list'] }

/** `params` is what the page is looking at: the answer is that list. */
function useMark(mutationFn, params) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ list }) => {
      queryClient.setQueryData(QUERY_KEYS.kitchenList(params), list)
      // A served meal can be on the stay's account.
      for (const queryKey of [['admissions'], ['records', 'section']]) queryClient.invalidateQueries({ queryKey })
    },
    onError: (error) => {
      if (error.status === 409 || error.status === 404) queryClient.invalidateQueries(LISTS)
    },
  })
}

export const useMarkMeals = (params) => useMark(markMeals, params)
export const useTakeBackMeal = (params) => useMark(takeBackMeal, params)

export const useMealTimes = () => useQuery({ queryKey: QUERY_KEYS.mealTimes, queryFn: listMealTimes })

function useMealTimeChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ times }) => {
      queryClient.setQueryData(QUERY_KEYS.mealTimes, times)
      queryClient.invalidateQueries(LISTS)
    },
  })
}

export const useCreateMealTime = () => useMealTimeChange(createMealTime)
export const useUpdateMealTime = () => useMealTimeChange(updateMealTime)
