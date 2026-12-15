import { useQuery, useQueryClient } from '@tanstack/react-query'
import { addBeds, createWard, listWards, updateBed, updateWard } from '../api/wards.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

/** Read afresh each time it is shown: other desks give out beds too. */
export const useWards = () => useQuery({ queryKey: QUERY_KEYS.wards, queryFn: listWards, staleTime: 0 })

function useWardChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ wards }) => queryClient.setQueryData(QUERY_KEYS.wards, wards),
    onError: (error) => {
      if (error.status === 409) queryClient.invalidateQueries({ queryKey: QUERY_KEYS.wards })
    },
  })
}

export const useCreateWard = () => useWardChange(createWard)
export const useUpdateWard = () => useWardChange(updateWard)
export const useAddBeds = () => useWardChange(addBeds)
export const useUpdateBed = () => useWardChange(updateBed)
