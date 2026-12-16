import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  cancelSupplierPayment,
  closePurchase,
  createPurchase,
  createSupplier,
  getDelivery,
  getPurchase,
  getSupplier,
  listDeliveries,
  listPurchases,
  listSuppliers,
  paySupplier,
  takeDelivery,
  updateSupplier,
} from '../api/purchasing.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

const LISTS = ['purchasing', 'list']

const listQuery = (name, read, params, options) => ({ queryKey: QUERY_KEYS.purchasingList(name, params), queryFn: () => read(params), placeholderData: keepPreviousData, ...options })

export const useSuppliers = (params, options) => useQuery(listQuery('suppliers', listSuppliers, params, options))
export const usePurchases = (params, options) => useQuery(listQuery('orders', listPurchases, params, options))
export const useDeliveries = (params, options) => useQuery(listQuery('deliveries', listDeliveries, params, options))

export const useSupplier = (id) => useQuery({ queryKey: QUERY_KEYS.supplier(id), queryFn: () => getSupplier(id) })
export const usePurchase = (id) => useQuery({ queryKey: QUERY_KEYS.purchase(id), queryFn: () => getPurchase(id), enabled: Boolean(id) })
export const useDelivery = (id) => useQuery({ queryKey: QUERY_KEYS.delivery(id), queryFn: () => getDelivery(id) })

/** `after(queryClient, response)` keeps what the answer holds; the lists are read again. */
function usePurchasingChange(mutationFn, after) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: (response) => {
      after?.(queryClient, response)
      queryClient.invalidateQueries({ queryKey: LISTS })
    },
    onError: (error) => {
      if (error.status === 409 || error.status === 404) queryClient.invalidateQueries({ queryKey: ['purchasing'] })
    },
  })
}

const keepSupplier = (queryClient, { supplier }) => queryClient.setQueryData(QUERY_KEYS.supplier(supplier.id), supplier)
const keepPurchase = (queryClient, { order }) => queryClient.setQueryData(QUERY_KEYS.purchase(order.id), order)

export const useCreateSupplier = () => usePurchasingChange(createSupplier)
export const useUpdateSupplier = () => usePurchasingChange(updateSupplier, (queryClient, { supplier }) => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.supplier(supplier.id) }))
export const usePaySupplier = () => usePurchasingChange(paySupplier, keepSupplier)
export const useCancelSupplierPayment = () => usePurchasingChange(cancelSupplierPayment, keepSupplier)
export const useCreatePurchase = () => usePurchasingChange(createPurchase, keepPurchase)
export const useClosePurchase = () => usePurchasingChange(closePurchase, keepPurchase)

/** A delivery changes the order it was for, what is owed, and the stock. */
export const useTakeDelivery = () =>
  usePurchasingChange(takeDelivery, (queryClient, { delivery }) => {
    queryClient.setQueryData(QUERY_KEYS.delivery(delivery.id), delivery)
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.supplier(delivery.supplier.id) })
    if (delivery.order) queryClient.invalidateQueries({ queryKey: QUERY_KEYS.purchase(delivery.order.id) })
    queryClient.invalidateQueries({ queryKey: ['medicines'] })
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.stockAlerts })
  })
