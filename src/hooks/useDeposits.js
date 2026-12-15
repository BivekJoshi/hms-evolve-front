import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { getDeposit, giveBackDeposit, listDeposits, takeDeposit } from '../api/deposits.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

export const useDeposits = (params) =>
  useQuery({ queryKey: QUERY_KEYS.deposits(params), queryFn: () => listDeposits(params), placeholderData: keepPreviousData })

export const useDeposit = (patientId) => useQuery({ queryKey: QUERY_KEYS.deposit(patientId), queryFn: () => getDeposit(patientId), staleTime: 0 })

/** Both answer with the balances and history, which a hospital stay on screen shows as well. */
function useDepositChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ deposit }) => {
      const { id, deposit: balances } = deposit.patient
      queryClient.setQueryData(QUERY_KEYS.deposit(id), deposit)
      queryClient.setQueriesData({ queryKey: ['admissions', 'one'] }, (stay) => (stay?.patient.id === id && stay.deposit ? { ...stay, deposit: balances } : stay))
      for (const queryKey of [['deposits', 'list'], ['bills', 'list'], ['admissions', 'list'], ['billing-options']]) queryClient.invalidateQueries({ queryKey })
    },
    onError: (error, { patientId }) => {
      if (error.status === 409) queryClient.invalidateQueries({ queryKey: QUERY_KEYS.deposit(patientId) })
    },
  })
}

export const useTakeDeposit = () => useDepositChange(takeDeposit)
export const useGiveBackDeposit = () => useDepositChange(giveBackDeposit)
