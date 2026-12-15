import { ROUTES } from '../constants/routes.js'

/** The parts of a login / signup / check-auth response the app keeps. */
export const pickSession = ({ user, hospital, permissions }) => ({ user, hospital, permissions })

/**
 * Nobody signed in. `notice` tells the person why, on the sign-in page.
 * `choseToLeave` is set when they signed out themselves: the next person to sign
 * in on this computer then starts at their own home, not at this person's page.
 */
export const signedOutSession = ({ notice = null, choseToLeave = false } = {}) => ({ user: null, notice, choseToLeave })

/** A 401 means the session is over, except for a wrong password on the sign-in form. */
export const endsSession = (error) => error?.status === 401 && error.code !== 'INVALID_CREDENTIALS'

/** What to tell someone whose session ended while they were working. */
export const endedNotice = (error) =>
  error.code === 'ACCOUNT_DISABLED' ? error.message : 'Your session has ended. Sign in again.'

/** Where a signed-in user belongs. */
export function getHomeRoute({ user, hospital }) {
  if (!user) return ROUTES.LOGIN
  if (user.role === 'SUPER_ADMIN') return ROUTES.ADMIN_KYB
  if (hospital?.status === 'ACTIVE') return ROUTES.DASHBOARD
  return ROUTES.KYB
}
