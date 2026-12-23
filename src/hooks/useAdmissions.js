import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addCharge,
  addStayAllergy,
  admitPatient,
  cancelAdmission,
  cancelCharge,
  cancelStayTests,
  discharge,
  getAdmission,
  keepInHospital,
  listAdmissions,
  movePatient,
  nameChargeDoctor,
  orderStayTests,
  recordStayVitals,
  removeStayAllergy,
  setHomeDay,
  setNurse,
  setStayDoctor,
  tickLeaving,
  untickLeaving,
  writeRound,
  writeSummary,
} from '../api/admissions.js'
import { cancelImagingFromStay, orderImagingFromStay } from '../api/imaging.js'
import { returnFromStay } from '../api/pharmacy.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

/** Kept current while it is on screen: doctors ask for beds and patients go home all day. */
export const useAdmissions = (params) =>
  useQuery({
    queryKey: QUERY_KEYS.admissions(params),
    queryFn: () => listAdmissions(params),
    placeholderData: keepPreviousData,
    refetchInterval: 60 * 1000,
  })

/**
 * Read afresh each time it opens, and not kept after it closes, like a visit. The
 * few seconds are for a page opened by a change that has just answered with it.
 */
export const useAdmission = (id) => useQuery({ queryKey: QUERY_KEYS.admission(id), queryFn: () => getAdmission(id), staleTime: 5000, gcTime: 0 })

/**
 * Every change answers with the whole stay, so the page needs no second request.
 * Lists are marked old, `alsoOld` as well, and read again when they are next opened.
 */
function useStayChange(mutationFn, alsoOld = []) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ admission, bill }) => {
      queryClient.setQueryData(QUERY_KEYS.admission(admission.id), admission)
      if (bill) queryClient.setQueryData(QUERY_KEYS.bill(bill.id), bill)
      for (const queryKey of [['admissions', 'list'], ...alsoOld]) queryClient.invalidateQueries({ queryKey, refetchType: 'none' })
    },
    onError: (error, { id }) => {
      if (error.status !== 409) return
      for (const queryKey of [QUERY_KEYS.admission(id), ['admissions', 'list'], QUERY_KEYS.wards, ['billing-options']]) queryClient.invalidateQueries({ queryKey })
    },
  })
}

export const useAdmitPatient = () => useStayChange(admitPatient, [['deposits'], ['bills', 'list']])
export const useMovePatient = () => useStayChange(movePatient)
export const useCancelAdmission = () => useStayChange(cancelAdmission)
export const useDischarge = () => useStayChange(discharge, [['deposits'], ['bills', 'list']])
export const useAddCharge = () => useStayChange(addCharge)
export const useNameChargeDoctor = () => useStayChange(nameChargeDoctor)
export const useCancelCharge = () => useStayChange(cancelCharge)
export const useReturnFromStay = () => useStayChange(returnFromStay, [['prescriptions'], ['medicines'], QUERY_KEYS.stockAlerts])

export const useSetStayDoctor = () => useStayChange(setStayDoctor, [QUERY_KEYS.wardBoard])
export const useSetNurse = () => useStayChange(setNurse, [QUERY_KEYS.wardBoard])
export const useSetHomeDay = () => useStayChange(setHomeDay, [QUERY_KEYS.wardBoard, QUERY_KEYS.wards])
export const useTickLeaving = () => useStayChange(tickLeaving)
export const useUntickLeaving = () => useStayChange(untickLeaving)

export const useRecordStayVitals = () => useStayChange(recordStayVitals)
export const useAddStayAllergy = () => useStayChange(addStayAllergy)
export const useRemoveStayAllergy = () => useStayChange(removeStayAllergy)
export const useWriteRound = () => useStayChange(writeRound)
export const useWriteSummary = () => useStayChange(writeSummary)
export const useKeepInHospital = () => useStayChange(keepInHospital)
export const useOrderStayTests = () => useStayChange(orderStayTests)
export const useCancelStayTests = () => useStayChange(cancelStayTests)
export const useOrderStayImaging = () => useStayChange(orderImagingFromStay)
export const useCancelStayImaging = () => useStayChange(cancelImagingFromStay)
