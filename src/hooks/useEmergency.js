import { useEffect, useState } from 'react'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  arrive,
  changeEmergency,
  endEmergency,
  findArriving,
  getBoard,
  getEmergency,
  getEmergencySetup,
  identify,
  listEnded,
  listOwing,
  payEmergency,
  putTestsOnStay,
  saveEmergencySetup,
  takeBackEnd,
  takePatient,
  triage,
} from '../api/emergency.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

/** The time now, for how long somebody has been waiting. */
export function useNow() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 20 * 1000)
    return () => clearInterval(timer)
  }, [])
  return now
}

/** Kept current while it is on screen: others write on it all the time. */
export const useEmergencyBoard = ({ refetchInterval = 15 * 1000 } = {}) => useQuery({ queryKey: QUERY_KEYS.emergencyBoard, queryFn: getBoard, staleTime: 0, gcTime: 0, refetchInterval })
/** For the start page, which stays open all day on every desk: once a minute is enough. */
export const useEmergencyAtStart = () => useEmergencyBoard({ refetchInterval: 60 * 1000 })
export const useEnded = (params) => useQuery({ queryKey: QUERY_KEYS.emergencyEnded(params), queryFn: () => listEnded(params), placeholderData: keepPreviousData, staleTime: 0 })
export const useOwing = (params, { enabled = true } = {}) =>
  useQuery({ queryKey: QUERY_KEYS.emergencyOwing(params), queryFn: () => listOwing(params), placeholderData: keepPreviousData, staleTime: 0, enabled })
export const useArriving = (params, { enabled = true } = {}) =>
  useQuery({ queryKey: QUERY_KEYS.emergencyPatients(params), queryFn: () => findArriving(params), placeholderData: keepPreviousData, staleTime: 0, enabled })
export const useEmergency = (id) => useQuery({ queryKey: QUERY_KEYS.emergency(id), queryFn: () => getEmergency(id), staleTime: 0, gcTime: 0, refetchInterval: 30 * 1000 })
export const useEmergencySetup = () => useQuery({ queryKey: QUERY_KEYS.emergencySetup, queryFn: getEmergencySetup })

export function useSaveEmergencySetup() {
  const queryClient = useQueryClient()
  return useMutationOnce({ mutationFn: saveEmergencySetup, onSuccess: ({ setup }) => queryClient.setQueryData(QUERY_KEYS.emergencySetup, setup) })
}

/** Every change answers with the whole visit, and a payment with the bill as well. */
function useEmergencyChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ visit, bill }) => {
      queryClient.setQueryData(QUERY_KEYS.emergency(visit.id), visit)
      if (bill) queryClient.setQueryData(QUERY_KEYS.bill(bill.id), bill)
      const old = [['emergency', 'board'], ['emergency', 'list'], ['appointments'], ['patients'], ['records'], ['admissions', 'list'], ...(bill ? [['bills', 'list'], ['deposits']] : [])]
      for (const queryKey of old) queryClient.invalidateQueries({ queryKey })
    },
    onError: (error, { id }) => {
      // What we showed is old: read it again.
      if (id && error.status === 409) for (const queryKey of [QUERY_KEYS.emergency(id), ['emergency', 'board'], ['billing-options']]) queryClient.invalidateQueries({ queryKey })
    },
  })
}

export const useArrive = () => useEmergencyChange(arrive)
export const useChangeEmergency = () => useEmergencyChange(changeEmergency)
export const useIdentify = () => useEmergencyChange(identify)
export const useTriage = () => useEmergencyChange(triage)
export const useTakePatient = () => useEmergencyChange(takePatient)
export const useEndEmergency = () => useEmergencyChange(endEmergency)
export const useTakeBackEnd = () => useEmergencyChange(takeBackEnd)
export const usePayEmergency = () => useEmergencyChange(payEmergency)
export const usePutTestsOnStay = () => useEmergencyChange(putTestsOnStay)
