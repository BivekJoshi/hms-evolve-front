import { useQuery, useQueryClient } from '@tanstack/react-query'
import { checkAuth } from '../api/auth.js'
import { QUERY_KEYS } from '../constants/queryKeys.js'
import { AuthContext } from './authContext.js'

/**
 * The signed-in user and their hospital, read once from /auth/check-auth and
 * kept in React Query's cache. Login and signup write the session straight in.
 */
function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const { data, isPending } = useQuery({
    queryKey: QUERY_KEYS.auth,
    queryFn: checkAuth,
    staleTime: 5 * 60 * 1000,
  })

  const session = data ?? null

  const value = {
    user: session?.user ?? null,
    hospital: session?.hospital ?? null,
    requiresKyb: session?.requiresKyb ?? false,
    isAuthenticated: Boolean(session?.user),
    isLoading: isPending,
    setSession: (nextSession) => queryClient.setQueryData(QUERY_KEYS.auth, nextSession),
    refreshSession: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.auth }),
    clearSession: () => {
      queryClient.setQueryData(QUERY_KEYS.auth, null)
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== QUERY_KEYS.auth[0] })
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
