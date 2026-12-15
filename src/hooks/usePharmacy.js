import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  correctStock,
  createMedicine,
  dispense,
  getMedicine,
  getPrescription,
  getStockAlerts,
  listMedicines,
  listPrescriptions,
  receiveStock,
  returnMedicines,
  updateMedicine,
  writeOffStock,
} from '../api/pharmacy.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

export const useMedicines = (params, { enabled = true } = {}) =>
  useQuery({ queryKey: QUERY_KEYS.medicines(params), queryFn: () => listMedicines(params), placeholderData: keepPreviousData, enabled })

export const useMedicine = (id) => useQuery({ queryKey: QUERY_KEYS.medicine(id), queryFn: () => getMedicine(id) })

export const useStockAlerts = () => useQuery({ queryKey: QUERY_KEYS.stockAlerts, queryFn: getStockAlerts })

/** Every change answers with the whole medicine, so its page needs no second request. */
function useMedicineChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ medicine }) => {
      if (medicine.batches) queryClient.setQueryData(QUERY_KEYS.medicine(medicine.id), medicine)
      queryClient.invalidateQueries({ queryKey: ['medicines', 'list'] })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.stockAlerts })
    },
    onError: (error) => {
      if (error.status === 409) queryClient.invalidateQueries({ queryKey: ['medicines'] })
    },
  })
}

export const useCreateMedicine = () => useMedicineChange(createMedicine)
export const useUpdateMedicine = () => useMedicineChange(updateMedicine)
export const useReceiveStock = () => useMedicineChange(receiveStock)
export const useCorrectStock = () => useMedicineChange(correctStock)
export const useWriteOffStock = () => useMedicineChange(writeOffStock)

/** `live` keeps the queue current while it is on screen: doctors finish visits all day. */
export const usePrescriptions = (params, { live = false } = {}) =>
  useQuery({
    queryKey: QUERY_KEYS.prescriptions(params),
    queryFn: () => listPrescriptions(params),
    placeholderData: keepPreviousData,
    refetchInterval: live ? 60 * 1000 : false,
  })

/** Read afresh each time it is opened: stock and what was given change at other counters. */
export const usePrescription = (id) =>
  useQuery({ queryKey: QUERY_KEYS.prescription(id), queryFn: () => getPrescription(id), staleTime: 0, gcTime: 0 })

/** Giving out and taking back both answer with the bill, which is the next page; or put it on a hospital stay, which is. */
function useCounterChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ bill }) => {
      if (bill) queryClient.setQueryData(QUERY_KEYS.bill(bill.id), bill)
      for (const queryKey of [['bills', 'list'], ['prescriptions'], ['medicines'], ['deposits'], ['admissions'], QUERY_KEYS.stockAlerts]) {
        queryClient.invalidateQueries({ queryKey, refetchType: 'none' })
      }
    },
  })
}

export const useDispense = () => useCounterChange(dispense)
export const useReturnMedicines = () => useCounterChange(returnMedicines)
