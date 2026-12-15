import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createPlan, deletePlan, listAdminPlans, listPlans, updatePlan } from '../api/plans.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

export const usePlans = () => useQuery({ queryKey: QUERY_KEYS.plans, queryFn: listPlans })

export const useAdminPlans = () => useQuery({ queryKey: QUERY_KEYS.adminPlans, queryFn: listAdminPlans })

/** Any change to a plan: refresh the admin list and what hospitals are offered. */
function usePlanChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.adminPlans })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.plans })
    },
  })
}

export const useCreatePlan = () => usePlanChange(createPlan)

export const useUpdatePlan = () => usePlanChange(updatePlan)

export const useDeletePlan = () => usePlanChange(deletePlan)
