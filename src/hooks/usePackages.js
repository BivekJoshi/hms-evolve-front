import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { getPackageSale, listPackages, listPackageSales, savePackage, sellPackage } from '../api/packages.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

/** Read afresh each time: what the parts cost, and which are in use, changes on other pages. */
export const usePackages = (params) => useQuery({ queryKey: QUERY_KEYS.packages(params), queryFn: () => listPackages(params), staleTime: 0 })

export function useSavePackage() {
  const queryClient = useQueryClient()
  return useMutationOnce({ mutationFn: savePackage, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['packages', 'list'] }) })
}

/** The laboratory and radiology work on them all day, so neither the list nor a sale is kept. */
export const usePackageSales = (params) =>
  useQuery({ queryKey: QUERY_KEYS.packageSales(params), queryFn: () => listPackageSales(params), placeholderData: keepPreviousData, staleTime: 0 })

export const usePackageSale = (id) => useQuery({ queryKey: QUERY_KEYS.packageSale(id), queryFn: () => getPackageSale(id), staleTime: 0, gcTime: 0 })

/** A sale is a bill and two orders as well. A refusal means that a price or the package has changed. */
export function useSellPackage() {
  const queryClient = useQueryClient()
  const refresh = (keys) => {
    for (const queryKey of keys) queryClient.invalidateQueries({ queryKey })
  }
  return useMutationOnce({
    mutationFn: sellPackage,
    onSuccess: ({ bill }) => {
      queryClient.setQueryData(QUERY_KEYS.bill(bill.id), bill)
      refresh([['packages'], ['bills', 'list'], ['lab-orders', 'list'], ['imaging-orders', 'list'], ['records'], ['deposits']])
    },
    onError: (error) => error.status === 409 && refresh([['packages', 'list'], ['billing-options']]),
  })
}
