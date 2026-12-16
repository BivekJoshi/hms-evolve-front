import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getBoard, getWaitingRoom, turnOffBoard, turnOnBoard } from '../api/queue.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { useMutationOnce } from './useMutationOnce.js'

/** The waiting-room screen keeps asking, also when nobody has touched it for days. It stops when the screen is turned off. */
export const useBoard = (code) =>
  useQuery({
    queryKey: QUERY_KEYS.board(code),
    queryFn: () => getBoard(code),
    staleTime: 0,
    retry: false,
    refetchInterval: (query) => (query.state.error?.status === 404 ? 60 * 1000 : 5 * 1000),
    refetchIntervalInBackground: true,
  })

export const useWaitingRoom = () => useQuery({ queryKey: QUERY_KEYS.waitingRoom, queryFn: getWaitingRoom })

function useWaitingRoomChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutationOnce({ mutationFn, onSuccess: ({ waitingRoom }) => queryClient.setQueryData(QUERY_KEYS.waitingRoom, waitingRoom) })
}

export const useTurnOnBoard = () => useWaitingRoomChange(turnOnBoard)
export const useTurnOffBoard = () => useWaitingRoomChange(turnOffBoard)
