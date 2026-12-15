export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  KYB: '/kyb',
  DASHBOARD: '/dashboard',
  ADMIN_KYB: '/admin/kyb',
  ADMIN_KYB_REVIEW: '/admin/kyb/:hospitalId',
  ADMIN_PLANS: '/admin/plans',
}

export const adminKybReviewPath = (hospitalId) => `/admin/kyb/${hospitalId}`
