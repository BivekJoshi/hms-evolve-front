import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { endedNotice, endsSession, signedOutSession } from '../helper/session.js'

// The backend's answer when the hospital is no longer (or not yet) active.
const HOSPITAL_LOCKED = new Set(['KYB_REQUIRED', 'HOSPITAL_SUSPENDED'])

/**
 * Every failed request passes through here once, so no page has to deal with
 * these itself: a session that ended leads to the sign-in page (through
 * ProtectedRoute), and a hospital whose status changed has its session re-read.
 */
function handleError(error) {
  if (endsSession(error)) replaceSession(signedOutSession({ notice: endedNotice(error) }))
  else if (HOSPITAL_LOCKED.has(error?.code)) queryClient.invalidateQueries({ queryKey: QUERY_KEYS.auth })
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleError }),
  mutationCache: new MutationCache({ onError: handleError }),
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 30 * 1000,
      // Retry when the server failed or could not be reached; a 4xx will not fix itself.
      retry: (failureCount, error) => (!error?.status || error.status >= 500) && failureCount < 2,
    },
    mutations: { retry: false },
  },
})

/** Everything loaded for the person who is signed in. */
export const LOADED = { predicate: (query) => query.queryKey[0] !== QUERY_KEYS.auth[0] }

/**
 * The tabs of a browser share one sign-in. When it changes in one of them, the others ask
 * who it is now: they would go on under the last person's name, and what is done there
 * would be written down as the next one's.
 */
const otherTabs = new BroadcastChannel('hms.session')
otherTabs.onmessage = () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.auth })

/** Someone signed in or out: swap the session and forget everything loaded for the last one. */
export function replaceSession(session) {
  queryClient.setQueryData(QUERY_KEYS.auth, session)
  queryClient.removeQueries(LOADED)
  otherTabs.postMessage('changed')
}
