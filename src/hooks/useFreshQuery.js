import { useQuery } from '@tanstack/react-query'

/**
 * What a form starts from: read again each time the form is opened, and not given before that
 * answer is there. A form that starts from an older copy puts old words back over newer ones.
 * While it is open nothing is read again under it; one that could not open tries again once
 * the connection is back.
 */
export function useFreshQuery(options) {
  const { data, error, isFetchedAfterMount } = useQuery({
    ...options,
    staleTime: 0, // so that it also reads when the same screen goes on to another page or piece of news
    refetchOnMount: 'always',
    refetchOnReconnect: ({ state }) => state.status === 'error',
  })
  const failed = isFetchedAfterMount ? error : null
  const isRead = isFetchedAfterMount && !failed && data !== undefined
  return { data: isRead ? data : undefined, error: failed, isPending: !isRead && !failed }
}
