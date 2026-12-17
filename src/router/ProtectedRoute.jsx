import { Navigate, Outlet, useLocation } from 'react-router'
import ConnectionError from '../components/common/ConnectionError.jsx'
import MoveToAddress from '../components/common/MoveToAddress.jsx'
import PageLoader from '../components/common/PageLoader.jsx'
import { HOSPITAL_SLUG, USES_ADDRESSES } from '../config/env.js'
import { ROUTES } from '../constants/routes.js'
import { getHomeRoute } from '../helper/session.js'
import { useAuth } from '../hooks/useAuth.js'

/**
 * Signed-in users only, each at their own hospital's address. Optionally limited to
 * `roles`, to people with a `permission` (or any of several), and to hospitals whose verification is
 * approved (`requireActiveHospital`). Anyone else is sent where they belong instead
 * of seeing an error. The backend checks who may do what; this only guides people.
 */
function ProtectedRoute({ roles, permission, requireActiveHospital = false, children }) {
  const { isLoading, loadError, retryLoad, isAuthenticated, choseToLeave, user, hospital, can } = useAuth()
  const location = useLocation()
  const path = location.pathname + location.search + location.hash

  if (isLoading) return <PageLoader fullScreen />
  if (loadError) return <ConnectionError message={loadError.message} onRetry={retryLoad} />
  if (!isAuthenticated) return <Navigate to={ROUTES.LOGIN} replace state={choseToLeave ? null : { from: path }} />
  // Platform admins, who have no hospital, work at the site's own address.
  if (USES_ADDRESSES && (hospital?.slug ?? null) !== HOSPITAL_SLUG) return <MoveToAddress slug={hospital?.slug} path={path} />
  if ((roles && !roles.includes(user.role)) || (permission && ![permission].flat().some(can))) {
    return <Navigate to={getHomeRoute({ user, hospital })} replace />
  }
  if (requireActiveHospital && hospital?.status !== 'ACTIVE') {
    return <Navigate to={ROUTES.KYB} replace />
  }

  return children ?? <Outlet />
}

export default ProtectedRoute
