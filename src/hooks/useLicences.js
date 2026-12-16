import { useQuery, useQueryClient } from '@tanstack/react-query'
import { addLicence, endLicence, listLicences, renewLicence } from '../api/licences.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

export const useHospitalLicences = ({ enabled = true } = {}) => useQuery({ queryKey: QUERY_KEYS.hospitalLicences, queryFn: listLicences, enabled })

function useLicenceChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: (data) => queryClient.setQueryData(QUERY_KEYS.hospitalLicences, data),
    onError: (error) => {
      if (error.status === 409) queryClient.invalidateQueries({ queryKey: QUERY_KEYS.hospitalLicences })
    },
  })
}

export const useAddLicence = () => useLicenceChange(addLicence)
export const useRenewLicence = () => useLicenceChange(renewLicence)
export const useEndLicence = () => useLicenceChange(endLicence)
