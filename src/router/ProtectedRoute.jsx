import { Navigate, Outlet, useLocation } from 'react-router'
import PageLoader from '../components/common/PageLoader.jsx'
import { ROUTES } from '../constants/routes.js'
import { getHomeRoute } from '../helper/session.js'
import { useAuth } from '../hooks/useAuth.js'

/**
 * Signed-in users only. Optionally limited to `roles`, and to hospitals whose
 * verification is approved (`requireActiveHospital`). Anyone else is sent
 * where they belong instead of seeing an error.
 */
function ProtectedRoute({ roles, requireActiveHospital = false, children }) {
  const { isLoading, isAuthenticated, user, hospital } = useAuth()
  const location = useLocation()

  if (isLoading) return <PageLoader fullScreen />
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location.pathname }} />
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={getHomeRoute({ user, hospital })} replace />
  }
  if (requireActiveHospital && hospital?.status !== 'ACTIVE') {
    return <Navigate to={ROUTES.KYB} replace />
  }

  return children ?? <Outlet />
}

export default ProtectedRoute
