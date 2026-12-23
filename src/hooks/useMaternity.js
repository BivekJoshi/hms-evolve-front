import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cancelCertificate, checkCertificate, getCertificate, listCertificates, listPregnancies } from '../api/maternity.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

export const usePregnancies = (params) => useQuery({ queryKey: QUERY_KEYS.pregnancies(params), queryFn: () => listPregnancies(params), placeholderData: keepPreviousData })

export const useCertificates = (params) => useQuery({ queryKey: QUERY_KEYS.certificates(params), queryFn: () => listCertificates(params), placeholderData: keepPreviousData })

/** Asked for when a button is pressed, and not kept: each time it is opened is written into the audit log. */
export const useOpenCertificate = () => useMutation({ mutationFn: getCertificate })
/** From the list, for whoever wrote it: the patient's page may be closed to them by now. */
export function useCancelCertificate() {
  const queryClient = useQueryClient()
  return useMutationOnce({ mutationFn: cancelCertificate, onSettled: () => queryClient.invalidateQueries({ queryKey: ['certificates'] }) })
}
export const useCheckCertificate = () => useMutation({ mutationFn: checkCertificate })
