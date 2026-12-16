import { useQuery, useQueryClient } from '@tanstack/react-query'
import { cancelImagingFromVisit, orderImagingFromVisit } from '../api/imaging.js'
import { cancelFromVisit, orderFromVisit } from '../api/lab.js'
import { addAllergy, addVisitNote, askForBed, getVisit, recordVitals, removeAllergy, saveConsultation } from '../api/visits.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

/**
 * Read afresh each time the page opens, and not kept after it closes: the doctor
 * must start from the latest notes, and medical details shouldn't linger.
 */
export const useVisit = (id) =>
  useQuery({ queryKey: QUERY_KEYS.visit(id), queryFn: () => getVisit(id), staleTime: 0, gcTime: 0 })

/** Every change answers with the whole visit, so nothing needs to be read again. */
function useVisitChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ visit }) => {
      const { id } = visit.appointment
      queryClient.setQueryData(QUERY_KEYS.visit(id), visit)
      queryClient.setQueryData(QUERY_KEYS.appointment(id), visit.appointment)
      queryClient.invalidateQueries({ queryKey: ['appointments', 'list'] })
    },
  })
}

export const useRecordVitals = () => useVisitChange(recordVitals)
export const useAddAllergy = () => useVisitChange(addAllergy)
export const useRemoveAllergy = () => useVisitChange(removeAllergy)
export const useSaveConsultation = () => useVisitChange(saveConsultation)
export const useOrderFromVisit = () => useVisitChange(orderFromVisit)
export const useCancelFromVisit = () => useVisitChange(cancelFromVisit)
export const useOrderImagingFromVisit = () => useVisitChange(orderImagingFromVisit)
export const useCancelImagingFromVisit = () => useVisitChange(cancelImagingFromVisit)
export const useAskForBed = () => useVisitChange(askForBed)
export const useAddVisitNote = () => useVisitChange(addVisitNote)
