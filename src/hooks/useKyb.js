import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addBankAccount,
  choosePlan,
  deleteBankAccount,
  deleteKybDocument,
  getHospitalOverview,
  getKyb,
  saveKyb,
  submitKyb,
  updateBankAccount,
  uploadKybDocument,
} from '../api/kyb.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useAuth } from './useAuth.js'
import { useMutationOnce } from './useMutationOnce.js'

export function useKyb({ enabled = true } = {}) {
  const { hospital, refreshSession } = useAuth()
  return useQuery({
    queryKey: QUERY_KEYS.kyb,
    queryFn: async () => {
      const kyb = await getKyb()
      // Reviewed since the session was read: update it first, or the dashboard
      // the page now links to would still be locked.
      if (hospital?.status === 'KYB_SUBMITTED' && kyb.status !== 'SUBMITTED') await refreshSession()
      return kyb
    },
    enabled,
  })
}

export function useSaveKyb() {
  const queryClient = useQueryClient()
  const { hospital, refreshSession } = useAuth()
  return useMutationOnce({
    mutationFn: saveKyb,
    onSuccess: (kyb) => {
      queryClient.setQueryData(QUERY_KEYS.kyb, kyb)
      if (kyb.hospitalName !== hospital?.name || kyb.hospitalPhone !== hospital?.phone) refreshSession() // the name stands above every page
    },
  })
}

export function useSubmitKyb() {
  const queryClient = useQueryClient()
  const { refreshSession } = useAuth()
  return useMutationOnce({
    mutationFn: submitKyb,
    onSuccess: (data) => {
      queryClient.setQueryData(QUERY_KEYS.kyb, data.kyb)
      // The hospital's status changed too (KYB_SUBMITTED).
      refreshSession()
    },
  })
}

export function useUploadKybDocument() {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn: uploadKybDocument,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.kyb }),
  })
}

export function useDeleteKybDocument() {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn: deleteKybDocument,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.kyb }),
  })
}

/** Bank account and plan changes answer with the whole dossier; store it as-is. */
function useKybUpdate(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn,
    onSuccess: (kyb) => queryClient.setQueryData(QUERY_KEYS.kyb, kyb),
  })
}

export const useAddBankAccount = () => useKybUpdate(addBankAccount)

export const useUpdateBankAccount = () => useKybUpdate(updateBankAccount)

export const useDeleteBankAccount = () => useKybUpdate(deleteBankAccount)

export const useChoosePlan = () => useKybUpdate(choosePlan)

/** Read again each time the dashboard is opened: what the admin has just set up is no longer on its list. */
export const useHospitalOverview = () =>
  useQuery({ queryKey: QUERY_KEYS.hospitalOverview, queryFn: getHospitalOverview, staleTime: 0 })
