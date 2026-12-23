import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { createPatient, listFollowUps, listPatients, updatePatient } from '../api/patients.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

export const usePatients = (params, { enabled = true } = {}) =>
  useQuery({
    queryKey: QUERY_KEYS.patients(params),
    queryFn: () => listPatients(params),
    placeholderData: keepPreviousData,
    enabled,
  })

/** Always read afresh: a visit may have ended a minute ago. */
export const useFollowUps = (patientId, { enabled = true } = {}) =>
  useQuery({
    queryKey: QUERY_KEYS.followUps(patientId),
    queryFn: () => listFollowUps(patientId),
    enabled: Boolean(patientId) && enabled,
    select: (data) => data.followUps,
    staleTime: 0,
    gcTime: 0,
  })

function usePatientChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: () => {
      for (const queryKey of [['patients'], ['records']]) queryClient.invalidateQueries({ queryKey })
    },
  })
}

export const useCreatePatient = () => usePatientChange(createPatient)
export const useUpdatePatient = () => usePatientChange(updatePatient)
