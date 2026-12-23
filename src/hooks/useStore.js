import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addStoreStock,
  askStore,
  changeStoreRequest,
  getShelf,
  getStoreAlerts,
  getStoreChoices,
  getStoreItem,
  getStoreRequest,
  listStoreItems,
  listStoreRequests,
  receiveFromStore,
  returnToStore,
  saveCount,
  saveStoreItem,
  takeStoreDelivery,
  throwAwayStock,
} from '../api/store.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

const STORE = { queryKey: ['store'] }

export const useStoreItems = (params, { enabled = true } = {}) =>
  useQuery({ queryKey: QUERY_KEYS.storeItems(params), queryFn: () => listStoreItems(params), placeholderData: keepPreviousData, enabled })
export const useStoreItem = (id) => useQuery({ queryKey: QUERY_KEYS.storeItem(id), queryFn: () => getStoreItem(id) })
export const useStoreAlerts = () => useQuery({ queryKey: QUERY_KEYS.storeAlerts, queryFn: getStoreAlerts })
/** Read afresh: it is what the numbers on the shelf are held against. */
export const useShelf = (params) => useQuery({ queryKey: QUERY_KEYS.storeShelf(params), queryFn: () => getShelf(params), staleTime: 0 })

export const useStoreChoices = () => useQuery({ queryKey: QUERY_KEYS.storeChoices, queryFn: getStoreChoices })
export const useStoreRequests = (params, { live = false } = {}) =>
  useQuery({ queryKey: QUERY_KEYS.storeRequests(params), queryFn: () => listStoreRequests(params), placeholderData: keepPreviousData, refetchInterval: live ? 60 * 1000 : false })
export const useStoreRequest = (id) => useQuery({ queryKey: QUERY_KEYS.storeRequest(id), queryFn: () => getStoreRequest(id) })

/** Nearly every change shows in several lists, so all of the store is read again when it is next looked at. */
function useStoreChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ item, request, delivery }) => {
      queryClient.invalidateQueries(STORE)
      if (item) queryClient.setQueryData(QUERY_KEYS.storeItem(item.id), item)
      if (request) queryClient.setQueryData(QUERY_KEYS.storeRequest(request.id), request)
      if (delivery) {
        queryClient.setQueryData(QUERY_KEYS.delivery(delivery.id), delivery)
        queryClient.invalidateQueries({ queryKey: ['purchasing'] })
      }
    },
    onError: (error) => {
      if (error.status === 409 || error.status === 404) queryClient.invalidateQueries(STORE)
    },
  })
}

export const useSaveStoreItem = () => useStoreChange(saveStoreItem)
export const useAddStoreStock = () => useStoreChange(addStoreStock)
export const useThrowAwayStock = () => useStoreChange(throwAwayStock)
export const useReturnToStore = () => useStoreChange(returnToStore)
export const useSaveCount = () => useStoreChange(saveCount)
export const useTakeStoreDelivery = () => useStoreChange(takeStoreDelivery)
export const useAskStore = () => useStoreChange(askStore)
export const useChangeStoreRequest = () => useStoreChange(changeStoreRequest)
export const useReceiveFromStore = () => useStoreChange(receiveFromStore)
