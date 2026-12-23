import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { cancelTrip, getTrip, listAmbulances, listTrips, payTrip, saveAmbulance, saveTrip, sendAmbulance, setInService, writeTime } from '../api/ambulances.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

const LIVE = 30 * 1000

export const useAmbulances = () => useQuery({ queryKey: QUERY_KEYS.ambulances, queryFn: listAmbulances, staleTime: 0, refetchInterval: LIVE })
export const useTrips = (params) => useQuery({ queryKey: QUERY_KEYS.trips(params), queryFn: () => listTrips(params), placeholderData: keepPreviousData, staleTime: 0, refetchInterval: LIVE })
export const useTrip = (id) => useQuery({ queryKey: QUERY_KEYS.trip(id), queryFn: () => getTrip(id), staleTime: 0, refetchInterval: LIVE })

function useAmbulanceChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ trip, bill }) => {
      if (trip) queryClient.setQueryData(QUERY_KEYS.trip(trip.id), trip)
      if (bill) queryClient.setQueryData(QUERY_KEYS.bill(bill.id), bill)
      for (const queryKey of [QUERY_KEYS.ambulances, ['ambulances', 'trips'], ['emergency', 'board'], ...(bill ? [['bills', 'list'], ['deposits']] : [])]) queryClient.invalidateQueries({ queryKey })
    },
    onError: (error) => {
      if (error.status === 409) queryClient.invalidateQueries({ queryKey: ['ambulances'] })
    },
  })
}

export const useSaveAmbulance = () => useAmbulanceChange(saveAmbulance)
export const useSetInService = () => useAmbulanceChange(setInService)
export const useSaveTrip = () => useAmbulanceChange(saveTrip)
export const useSendAmbulance = () => useAmbulanceChange(sendAmbulance)
export const useWriteTime = () => useAmbulanceChange(writeTime)
export const useCancelTrip = () => useAmbulanceChange(cancelTrip)
export const usePayTrip = () => useAmbulanceChange(payTrip)
