import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createBill,
  createService,
  createTaxRule,
  getBill,
  getBillingOptions,
  listBills,
  listServices,
  listTaxRules,
  refundBill,
  updateService,
  updateTaxRule,
} from '../api/billing.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

/** Services on offer and taxes in force. Rarely changes; a payment at an old price is refused and this is read again. */
export const useBillingOptions = () =>
  useQuery({ queryKey: QUERY_KEYS.billingOptions, queryFn: getBillingOptions, staleTime: 5 * 60 * 1000 })

export const useBills = (params) =>
  useQuery({ queryKey: QUERY_KEYS.bills(params), queryFn: () => listBills(params), placeholderData: keepPreviousData })

export const useBill = (id) => useQuery({ queryKey: QUERY_KEYS.bill(id), queryFn: () => getBill(id) })

/**
 * Take a payment. The answer is the finished bill, so the receipt opens without a
 * request, and the appointment it paid for is marked paid from it as well.
 */
export function useCreateBill() {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn: createBill,
    onSuccess: ({ bill }) => {
      queryClient.setQueryData(QUERY_KEYS.bill(bill.id), bill)
      queryClient.invalidateQueries({ queryKey: ['bills', 'list'] })
      if (bill.lines.some((line) => line.kind === 'CONSULTATION')) {
        queryClient.setQueryData(
          QUERY_KEYS.appointment(bill.appointmentId),
          (current) => current && { ...current, paymentDue: false, paidBill: { id: bill.id, billNo: bill.billNo, total: bill.total } },
        )
        queryClient.invalidateQueries({ queryKey: ['appointments', 'list'] })
      }
    },
    onError: (error, variables) => {
      if (error.status !== 409) return
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.billingOptions })
      if (variables.appointmentId) queryClient.invalidateQueries({ queryKey: QUERY_KEYS.appointment(variables.appointmentId) })
    },
  })
}

export function useRefundBill() {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn: refundBill,
    onSuccess: ({ bill }) => {
      queryClient.setQueryData(QUERY_KEYS.bill(bill.id), bill)
      queryClient.invalidateQueries({ queryKey: ['bills', 'list'] })
      queryClient.invalidateQueries({ queryKey: ['appointments'] }) // the visit is unpaid again
    },
  })
}

export const useServices = () => useQuery({ queryKey: QUERY_KEYS.services, queryFn: listServices })

export const useTaxRules = () => useQuery({ queryKey: QUERY_KEYS.taxRules, queryFn: listTaxRules })

/** Prices and taxes also feed the payment form. */
function useSetupChange(mutationFn, queryKey) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.billingOptions })
    },
  })
}

export const useCreateService = () => useSetupChange(createService, QUERY_KEYS.services)
export const useUpdateService = () => useSetupChange(updateService, QUERY_KEYS.services)
export const useCreateTaxRule = () => useSetupChange(createTaxRule, QUERY_KEYS.taxRules)
export const useUpdateTaxRule = () => useSetupChange(updateTaxRule, QUERY_KEYS.taxRules)
