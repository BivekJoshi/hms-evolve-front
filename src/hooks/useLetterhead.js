import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getLetterhead, removeLogo, saveLetterhead, saveLogo } from '../api/letterhead.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useAuth } from './useAuth.js'
import { useMutationOnce } from './useMutationOnce.js'

export const useLetterhead = () => useQuery({ queryKey: QUERY_KEYS.letterhead, queryFn: getLetterhead })

/** The logo and the phone number are also part of the session: the bar above every page shows them. */
function useLetterheadChange(mutationFn) {
  const queryClient = useQueryClient()
  const { refreshSession } = useAuth()
  return useMutationOnce({
    mutationFn,
    onSuccess: ({ letterhead }) => {
      queryClient.setQueryData(QUERY_KEYS.letterhead, letterhead)
      refreshSession()
    },
  })
}

export const useSaveLetterhead = () => useLetterheadChange(saveLetterhead)
export const useSaveLogo = () => useLetterheadChange(saveLogo)
export const useRemoveLogo = () => useLetterheadChange(removeLogo)
