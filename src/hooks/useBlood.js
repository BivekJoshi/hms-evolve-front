import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { changeBlood, changeBloodSetup, getBloodDonor, getBloodRequest, getBloodSetup, getBloodStock, getBloodUnit, getFittingUnits, listBlood } from '../api/blood.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

// Nothing of the blood bank is taken from an earlier visit to the page: a unit may be gone since.

export const useBloodStock = ({ enabled = true } = {}) => useQuery({ queryKey: QUERY_KEYS.blood('stock'), queryFn: getBloodStock, staleTime: 0, enabled })

/** `list` is "requests", "units", "donors" or "samples". `live` keeps it current while it is on screen. */
export const useBloodList = (list, params, { live = false } = {}) =>
  useQuery({ queryKey: QUERY_KEYS.blood(list, params), queryFn: () => listBlood(list, params), placeholderData: keepPreviousData, staleTime: 0, refetchInterval: live ? 60 * 1000 : false })

export const useBloodRequest = (id) => useQuery({ queryKey: QUERY_KEYS.blood('request', String(id)), queryFn: () => getBloodRequest(id), staleTime: 0 })
export const useBloodUnit = (id) => useQuery({ queryKey: QUERY_KEYS.blood('unit', String(id)), queryFn: () => getBloodUnit(id), staleTime: 0 })
export const useBloodDonor = (id) => useQuery({ queryKey: QUERY_KEYS.blood('donor', String(id)), queryFn: () => getBloodDonor(id), staleTime: 0 })

/** Refused or not, what is on the screen may no longer be true: a colleague may have taken the unit. */
export function useBloodChange() {
  const queryClient = useQueryClient()
  return useMutationOnce({ mutationFn: changeBlood, onSettled: () => queryClient.invalidateQueries({ queryKey: ['blood'] }) })
}

export const useBloodSetup = () => useQuery({ queryKey: QUERY_KEYS.blood('setup'), queryFn: getBloodSetup })
export function useBloodSetupChange() {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn: changeBloodSetup,
    onSuccess: ({ setup }) => {
      queryClient.setQueryData(QUERY_KEYS.blood('setup'), setup)
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.blood('stock') })
    },
  })
}

export const useFittingUnits = (patientId, requestId) =>
  useQuery({ queryKey: QUERY_KEYS.blood('fitting', String(patientId), requestId), queryFn: () => getFittingUnits({ patientId, requestId }), staleTime: 0, gcTime: 0 })
