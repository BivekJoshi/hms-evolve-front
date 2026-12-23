import { useQuery, useQueryClient } from '@tanstack/react-query'
import { checkAuth } from '../api/auth.js'
import { LOADED } from '../config/queryClient.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { endedNotice, endsSession, pickSession, signedOutSession } from '../helper/session.js'
import { AuthContext } from './authContext.js'

/**
 * The signed-in user, their hospital and permissions, read once from
 * /auth/check-auth and kept in React Query's cache. Login and signup write the
 * session straight in (hooks/useAuth.js).
 */
function AuthProvider({ children }) {
  const queryClient = useQueryClient()

  const { data, error, isPending, refetch } = useQuery({
    queryKey: QUERY_KEYS.auth,
    queryFn: async () => {
      const last = queryClient.getQueryData(QUERY_KEYS.auth)?.user
      try {
        const session = pickSession(await checkAuth())
        // Somebody else signed in, in another tab: the page that is open here is read again as theirs.
        if (last && last.id !== session.user.id) queryClient.resetQueries(LOADED)
        return session
      } catch (failure) {
        if (!endsSession(failure)) throw failure
        if (last) queryClient.removeQueries(LOADED)
        // Nothing to explain to a visitor who was never signed in.
        const isVisitor = failure.code === 'AUTH_REQUIRED' && !last
        return signedOutSession({ notice: isVisitor ? null : endedNotice(failure) })
      }
    },
    // Back at the tab after five minutes or more: check that the session still
    // stands, and pick up changes an admin made meanwhile.
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
  })

  const permissions = data?.permissions ?? []

  const value = {
    user: data?.user ?? null,
    hospital: data?.hospital ?? null,
    can: (permission) => permissions.includes(permission),
    isAuthenticated: Boolean(data?.user),
    isLoading: isPending,
    // Set only when we don't know who this is, for example when the server is down.
    loadError: data ? null : error,
    retryLoad: refetch,
    notice: data?.notice ?? null,
    choseToLeave: data?.choseToLeave ?? false,
    refreshSession: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.auth }),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
