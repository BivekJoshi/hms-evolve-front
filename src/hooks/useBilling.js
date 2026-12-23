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
  nameLineDoctor,
  refundBill,
  updateService,
  updateTaxRule,
} from '../api/billing.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

/**
 * Services on offer and taxes in force, and for a patient what they have paid in
 * advance. Prices rarely change, and a payment at an old one is refused and this
 * is read again. A deposit is read afresh: other desks use it too.
 */
export const useBillingOptions = (patientId, { enabled = true } = {}) =>
  useQuery({
    enabled,
    queryKey: QUERY_KEYS.billingOptions(patientId),
    queryFn: () => getBillingOptions(patientId),
    placeholderData: keepPreviousData,
    ...(patientId ? { staleTime: 0, gcTime: 0 } : { staleTime: 5 * 60 * 1000 }),
  })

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
    onSuccess: ({ bill }, { fullFee }) => {
      queryClient.setQueryData(QUERY_KEYS.bill(bill.id), bill)
      queryClient.invalidateQueries({ queryKey: ['bills', 'list'] })
      if (bill.fromDeposit) queryClient.invalidateQueries({ queryKey: ['deposits'] })
      const fee = bill.lines.find((line) => line.kind === 'CONSULTATION')
      if (fee) {
        queryClient.setQueryData(
          QUERY_KEYS.appointment(bill.appointmentId),
          (current) => current && {
            ...current,
            consultationFee: fee.unitPrice,
            followUp: fullFee ? null : current.followUp && { ...current.followUp, fullFee: null },
            paymentDue: false,
            paidBill: { id: bill.id, billNo: bill.billNo, total: bill.total },
          },
        )
        queryClient.invalidateQueries({ queryKey: ['appointments', 'list'] })
      }
    },
    onError: (error, variables) => {
      if (error.status !== 409) return
      queryClient.invalidateQueries({ queryKey: ['billing-options'] })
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
      // What it paid for is unpaid again, and a deposit may have its money back.
      for (const key of ['appointments', 'lab-orders', 'imaging-orders', 'admissions', 'deposits']) queryClient.invalidateQueries({ queryKey: [key] })
    },
  })
}

/** Say or correct which doctor carried a service on a bill out. */
export function useNameLineDoctor() {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn: nameLineDoctor,
    onSuccess: ({ bill }) => {
      queryClient.setQueryData(QUERY_KEYS.bill(bill.id), bill)
      if (bill.admissionId) queryClient.invalidateQueries({ queryKey: QUERY_KEYS.admission(bill.admissionId) })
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
      queryClient.invalidateQueries({ queryKey: ['billing-options'] })
    },
  })
}

export const useCreateService = () => useSetupChange(createService, QUERY_KEYS.services)
export const useUpdateService = () => useSetupChange(updateService, QUERY_KEYS.services)
export const useCreateTaxRule = () => useSetupChange(createTaxRule, QUERY_KEYS.taxRules)
export const useUpdateTaxRule = () => useSetupChange(updateTaxRule, QUERY_KEYS.taxRules)
