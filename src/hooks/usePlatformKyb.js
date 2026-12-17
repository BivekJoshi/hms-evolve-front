import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { approveKyb, correctHospital, getKybReview, listKybQueue, rejectKyb } from '../api/platform.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

export const useKybQueue = (status) =>
  useQuery({
    queryKey: QUERY_KEYS.kybQueue(status),
    queryFn: () => listKybQueue(status),
    // Keep the last tab's rows (and counts) on screen while the next one loads.
    placeholderData: keepPreviousData,
  })

export const useKybReview = (hospitalId) =>
  useQuery({ queryKey: QUERY_KEYS.kybReview(hospitalId), queryFn: () => getKybReview(hospitalId) })

/** After a decision or a correction: show the new state, and refresh every queue tab. */
function useDecision(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: (data) => {
      queryClient.setQueryData(QUERY_KEYS.kybReview(data.kyb.hospitalId), data.kyb)
      queryClient.invalidateQueries({ queryKey: ['platform', 'kyb', 'queue'] })
    },
  })
}

export const useApproveKyb = () => useDecision(approveKyb)

export const useRejectKyb = () => useDecision(rejectKyb)

export const useCorrectHospital = () => useDecision(correctHospital)
