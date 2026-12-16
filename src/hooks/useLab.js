import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  cancelLabOrder,
  createLabOrder,
  getLabOrder,
  listLabOrders,
  listLabTests,
  payLabOrder,
  putOnStay,
  rejectSample,
  saveLabTest,
  saveResults,
  switchLabTest,
  takeSamples,
} from '../api/lab.js'
import { cancelSendOut, sendAway } from '../api/labSafety.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

export const useLabTests = (params, { enabled = true } = {}) =>
  useQuery({ queryKey: QUERY_KEYS.labTests(params), queryFn: () => listLabTests(params), placeholderData: keepPreviousData, enabled })

function useLabTestChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({ mutationFn, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['lab-tests'] }) })
}

export const useSaveLabTest = () => useLabTestChange(saveLabTest)
export const useSwitchLabTest = () => useLabTestChange(switchLabTest)

/** `live` keeps the queue current while it is on screen. */
export const useLabOrders = (params, { live = false } = {}) =>
  useQuery({
    queryKey: QUERY_KEYS.labOrders(params),
    queryFn: () => listLabOrders(params),
    placeholderData: keepPreviousData,
    refetchInterval: live ? 60 * 1000 : false,
  })

/** Read afresh each time it is opened, and not kept: results are entered at other desks too. */
export const useLabOrder = (id) => useQuery({ queryKey: QUERY_KEYS.labOrder(id), queryFn: () => getLabOrder(id), staleTime: 0, gcTime: 0 })

/** Every change answers with the whole order, and a payment with the bill as well. */
function useLabOrderChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ order, bill }) => {
      queryClient.setQueryData(QUERY_KEYS.labOrder(order.id), order)
      if (bill) queryClient.setQueryData(QUERY_KEYS.bill(bill.id), bill)
      for (const queryKey of [['lab-orders', 'list'], ['lab-orders', 'sent'], ['appointments', 'list'], ['bills', 'list'], ['admissions', 'list'], ...(bill?.fromDeposit ? [['deposits']] : [])]) queryClient.invalidateQueries({ queryKey })
    },
    onError: (error, variables) => {
      // What we showed is old: read it again. Not for results: the typed values must stay.
      if (error.status === 409 && variables.id && !variables.tests) queryClient.invalidateQueries({ queryKey: QUERY_KEYS.labOrder(variables.id) })
      if (error.status === 409 && variables.payment) queryClient.invalidateQueries({ queryKey: ['billing-options'] })
    },
  })
}

export const useCreateLabOrder = () => useLabOrderChange(createLabOrder)
export const usePayLabOrder = () => useLabOrderChange(payLabOrder)
export const usePutOnStay = () => useLabOrderChange(putOnStay)
export const useCancelLabOrder = () => useLabOrderChange(cancelLabOrder)
export const useTakeSamples = () => useLabOrderChange(takeSamples)
export const useRejectSample = () => useLabOrderChange(rejectSample)
export const useSaveResults = () => useLabOrderChange(saveResults)
export const useSendAway = () => useLabOrderChange(sendAway)
export const useCancelSendOut = () => useLabOrderChange(cancelSendOut)
