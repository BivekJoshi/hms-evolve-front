import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { answerDemoRequest, listDemoRequests, requestDemo } from '../api/demoRequests.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

export const useRequestDemo = () => useMutationOnce({ mutationFn: requestDemo })

export const useDemoRequests = (params) =>
  useQuery({
    queryKey: QUERY_KEYS.demoRequests(params),
    queryFn: () => listDemoRequests(params),
    placeholderData: keepPreviousData,
  })

export function useAnswerDemoRequest() {
  const queryClient = useQueryClient()
  return useMutationOnce({
    mutationFn: answerDemoRequest,
    // Answering moves a request down the list, perhaps to another page.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['platform', 'demo-requests'] }),
  })
}
