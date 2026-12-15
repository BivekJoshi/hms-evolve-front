import { Navigate, Outlet, useLocation } from 'react-router'
import PageLoader from '../components/common/PageLoader.jsx'
import { getHomeRoute } from '../helper/session.js'
import { useAuth } from '../hooks/useAuth.js'

/**
 * Sign-in and sign-up pages. Once a session exists (already signed in, or the
 * moment login/signup succeeds) the user moves on: back to the page they were
 * sent away from, or to their home.
 */
function GuestRoute() {
  const { isLoading, isAuthenticated, user, hospital } = useAuth()
  const location = useLocation()

  if (isLoading) return <PageLoader fullScreen />
  if (isAuthenticated) {
    return <Navigate to={location.state?.from || getHomeRoute({ user, hospital })} replace />
  }
  return <Outlet />
}

export default GuestRoute
