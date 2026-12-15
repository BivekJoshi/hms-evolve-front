import { ROUTES } from '../constants/routes.js'

/** The parts of a login / signup / check-auth response the app keeps. */
export const pickSession = ({ user, hospital, requiresKyb }) => ({ user, hospital, requiresKyb })

/** Where a signed-in user belongs. */
export function getHomeRoute({ user, hospital }) {
  if (!user) return ROUTES.LOGIN
  if (user.role === 'SUPER_ADMIN') return ROUTES.ADMIN_KYB
  if (hospital?.status === 'ACTIVE') return ROUTES.DASHBOARD
  return ROUTES.KYB
}
