import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addInsurance,
  createInsurer,
  getInsurance,
  listInsurers,
  removeInsurance,
  switchInsurer,
  updateInsurance,
  updateInsurer,
  uploadCard,
} from '../api/insurance.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

export const useInsurers = () => useQuery({ queryKey: QUERY_KEYS.insurers, queryFn: listInsurers })

/** The answer takes its place in the list, so the page needs no second request. */
function useInsurerChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ insurer }) =>
      queryClient.setQueryData(QUERY_KEYS.insurers, (list = []) =>
        list.some((item) => item.id === insurer.id) ? list.map((item) => (item.id === insurer.id ? insurer : item)) : [...list, insurer],
      ),
  })
}

export const useCreateInsurer = () => useInsurerChange(createInsurer)
export const useUpdateInsurer = () => useInsurerChange(updateInsurer)
export const useSwitchInsurer = () => useInsurerChange(switchInsurer)

/** Read afresh each time it opens, and not kept: another desk may have changed it. */
export const usePatientInsurance = (patientId) =>
  useQuery({ queryKey: QUERY_KEYS.insurance(patientId), queryFn: () => getInsurance(patientId), staleTime: 0, gcTime: 0 })

/** Every change answers with all of the patient's insurance. */
function useKeepAnswer() {
  const queryClient = useQueryClient()
  return {
    onSuccess: (data) => queryClient.setQueryData(QUERY_KEYS.insurance(data.patient.id), data),
    onError: (error, { patientId }) => {
      if (error.status === 404 || error.status === 409) queryClient.invalidateQueries({ queryKey: QUERY_KEYS.insurance(patientId) })
    },
  }
}

export const useAddInsurance = () => useMutationOnce({ mutationFn: addInsurance, ...useKeepAnswer() })
export const useUpdateInsurance = () => useMutationOnce({ mutationFn: updateInsurance, ...useKeepAnswer() })
export const useRemoveInsurance = () => useMutationOnce({ mutationFn: removeInsurance, ...useKeepAnswer() })
/** Plain useMutation: two different photos look the same to useMutationOnce. */
export const useUploadCard = () => useMutation({ mutationFn: uploadCard, ...useKeepAnswer() })
