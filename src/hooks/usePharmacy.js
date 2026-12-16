import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  approveWriteOff,
  correctStock,
  createMedicine,
  dispense,
  getMedicine,
  getPrescription,
  getStockAlerts,
  listBatchPatients,
  listMedicines,
  listPrescriptions,
  listReviews,
  listWriteOffs,
  receiveStock,
  recordDisposal,
  refuseWriteOff,
  returnMedicines,
  updateMedicine,
  writeOffStock,
  writeReview,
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

/** Writing off: what is put aside, and then approved, moves the stock of a medicine. */
function useWriteOffChange(mutationFn) {
  const queryClient = useQueryClient()
  const readAgain = () => {
    for (const queryKey of [['write-offs'], ['medicines'], QUERY_KEYS.stockAlerts]) queryClient.invalidateQueries({ queryKey })
  }
  return useMutationOnce({
    mutationFn,
    onSuccess: readAgain,
    onError: (error) => {
      if (error.status === 409) readAgain()
    },
  })
}

export const useWriteOffs = (params, { enabled = true } = {}) => useQuery({ queryKey: QUERY_KEYS.writeOffs(params), queryFn: () => listWriteOffs(params), enabled, placeholderData: keepPreviousData, staleTime: 0 })
export const useWriteOffStock = () => useWriteOffChange(writeOffStock)
export const useApproveWriteOff = () => useWriteOffChange(approveWriteOff)
export const useRefuseWriteOff = () => useWriteOffChange(refuseWriteOff)
export const useRecordDisposal = () => useWriteOffChange(recordDisposal)

export const useBatchPatients = (batchId, params) => useQuery({ queryKey: QUERY_KEYS.batchPatients(batchId, params), queryFn: () => listBatchPatients(batchId, params), placeholderData: keepPreviousData, staleTime: 0 })

/** Four kinds of records in one list, so their ids repeat. */
const withKeys = (data) => ({ ...data, rows: data.rows.map((row) => ({ ...row, key: `${row.kind}-${row.id}` })) })
export const useReviews = (params, { enabled = true } = {}) =>
  useQuery({ queryKey: QUERY_KEYS.reviews(params), queryFn: () => listReviews(params), enabled, select: withKeys, placeholderData: keepPreviousData, staleTime: 0 })

export function useWriteReview() {
  const queryClient = useQueryClient()
  const readAgain = () => queryClient.invalidateQueries({ queryKey: ['reviews'] })
  return useMutationOnce({
    mutationFn: writeReview,
    onSuccess: readAgain,
    onError: (error) => {
      if (error.status === 409) readAgain()
    },
  })
}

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
