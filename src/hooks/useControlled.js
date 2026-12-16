import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { allowControlled, getRegister, listControlled, listWitnesses } from '../api/pharmacy.js'
import { witnessFields } from '../constants/pharmacy.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useAuth } from './useAuth.js'
import { useMutationOnce } from './useMutationOnce.js'

export const useControlled = () => useQuery({ queryKey: QUERY_KEYS.controlled, queryFn: listControlled, staleTime: 0 })

export function useAllowControlled() {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn: allowControlled,
    onSuccess: (data) => {
      queryClient.setQueryData(QUERY_KEYS.controlled, data)
      queryClient.invalidateQueries({ queryKey: ['prescriptions'] })
    },
  })
}

export const useRegister = (medicineId, params) =>
  useQuery({ queryKey: QUERY_KEYS.register(medicineId, params), queryFn: () => getRegister(medicineId, params), placeholderData: keepPreviousData, staleTime: 0 })

/** Colleagues who can stand by, for someone who handles stock. */
export function useWitnesses() {
  const { can } = useAuth()
  const { data = [] } = useQuery({ queryKey: QUERY_KEYS.witnesses, queryFn: listWitnesses, enabled: can('medicine:manage') })
  return data
}

/** For FormDialog's `moreFields`: the server asks for a witness when a medicine is controlled. */
export function useWitnessFields() {
  const people = useWitnesses()
  return (error) => (['WITNESS_NEEDED', 'WRONG_WITNESS'].includes(error.code) ? witnessFields(people) : null)
}
