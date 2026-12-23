import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  cancelImagingOrder,
  createImagingOrder,
  createStudy,
  getImagingOrder,
  listImagingOrders,
  listReaders,
  listStudies,
  payImagingOrder,
  putImagingOnStay,
  takePictures,
  updateStudy,
  writeReport,
} from '../api/imaging.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

export const useStudies = (params, { enabled = true } = {}) =>
  useQuery({ queryKey: QUERY_KEYS.imagingStudies(params), queryFn: () => listStudies(params), placeholderData: keepPreviousData, enabled })

function useStudyChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({ mutationFn, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['imaging-studies'] }) })
}

export const useCreateStudy = () => useStudyChange(createStudy)
export const useUpdateStudy = () => useStudyChange(updateStudy)

/** `live` keeps the queue current while it is on screen. */
export const useImagingOrders = (params, { live = false } = {}) =>
  useQuery({
    queryKey: QUERY_KEYS.imagingOrders(params),
    queryFn: () => listImagingOrders(params),
    placeholderData: keepPreviousData,
    refetchInterval: live ? 60 * 1000 : false,
  })

/** Read afresh each time it is opened, and not kept: others work on it too. */
export const useImagingOrder = (id) => useQuery({ queryKey: QUERY_KEYS.imagingOrder(id), queryFn: () => getImagingOrder(id), staleTime: 0, gcTime: 0 })

/** Every change answers with the whole order, and a payment with the bill as well. */
function useOrderChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ order, bill }) => {
      queryClient.setQueryData(QUERY_KEYS.imagingOrder(order.id), order)
      if (bill) queryClient.setQueryData(QUERY_KEYS.bill(bill.id), bill)
      for (const queryKey of [['imaging-orders', 'list'], ['appointments', 'list'], ['bills', 'list'], ['admissions', 'list'], ...(bill?.fromDeposit ? [['deposits']] : [])]) queryClient.invalidateQueries({ queryKey })
    },
    onError: (error, variables) => {
      // What we showed is old: read it again. Not for a report: the typed words must stay.
      if (error.status === 409 && variables.id && !variables.findings) queryClient.invalidateQueries({ queryKey: QUERY_KEYS.imagingOrder(variables.id) })
      if (error.status === 409 && variables.payment) queryClient.invalidateQueries({ queryKey: ['billing-options'] })
    },
  })
}

export const useCreateImagingOrder = () => useOrderChange(createImagingOrder)
export const usePayImagingOrder = () => useOrderChange(payImagingOrder)
export const usePutImagingOnStay = () => useOrderChange(putImagingOnStay)
export const useCancelImagingOrder = () => useOrderChange(cancelImagingOrder)
export const useTakePictures = () => useOrderChange(takePictures)
export const useReaders = ({ enabled = true } = {}) => useQuery({ queryKey: QUERY_KEYS.imagingReaders, queryFn: listReaders, enabled })
export const useWriteReport = () => useOrderChange(writeReport)
