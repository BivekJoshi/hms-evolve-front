import { Navigate, Outlet, useLocation } from 'react-router'
import ConnectionError from '../components/common/ConnectionError.jsx'
import PageLoader from '../components/common/PageLoader.jsx'
import { ROUTES } from '../constants/routes.js'
import { getHomeRoute } from '../helper/session.js'
import { useAuth } from '../hooks/useAuth.js'

/**
 * Signed-in users only. Optionally limited to `roles`, to people with a
 * `permission`, and to hospitals whose verification is approved
 * (`requireActiveHospital`). Anyone else is sent where they belong instead of
 * seeing an error. The backend checks the same things; this only guides people.
 */
function ProtectedRoute({ roles, permission, requireActiveHospital = false, children }) {
  const { isLoading, loadError, retryLoad, isAuthenticated, choseToLeave, user, hospital, can } = useAuth()
  const location = useLocation()

  if (isLoading) return <PageLoader fullScreen />
  if (loadError) return <ConnectionError message={loadError.message} onRetry={retryLoad} />
  if (!isAuthenticated) {
    const from = location.pathname + location.search + location.hash
    return <Navigate to={ROUTES.LOGIN} replace state={choseToLeave ? null : { from }} />
  }
  if ((roles && !roles.includes(user.role)) || (permission && !can(permission))) {
    return <Navigate to={getHomeRoute({ user, hospital })} replace />
  }
  if (requireActiveHospital && hospital?.status !== 'ACTIVE') {
    return <Navigate to={ROUTES.KYB} replace />
  }

  return children ?? <Outlet />
}

export default ProtectedRoute
