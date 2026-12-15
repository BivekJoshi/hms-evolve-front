export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  ACCOUNT: '/account',
  KYB: '/kyb',
  DASHBOARD: '/dashboard',
  APPOINTMENTS: '/appointments',
  NEW_APPOINTMENT: '/appointments/new',
  APPOINTMENT: '/appointments/:appointmentId',
  VISIT: '/appointments/:appointmentId/visit',
  PATIENTS: '/patients',
  DOCTORS: '/doctors',
  DOCTOR: '/doctors/:doctorId',
  DEPARTMENTS: '/departments',
  PHARMACY: '/pharmacy',
  PHARMACY_SALE: '/pharmacy/sale',
  PRESCRIPTION: '/pharmacy/prescriptions/:consultationId',
  MEDICINES: '/medicines',
  MEDICINE: '/medicines/:medicineId',
  LAB: '/lab',
  LAB_ORDER: '/lab/orders/:orderId',
  LAB_TESTS: '/lab/tests',
  BILLS: '/bills',
  BILL: '/bills/:billId',
  BILLING_SETUP: '/billing-setup',
  STAFF: '/staff',
  ADMIN_KYB: '/admin/kyb',
  ADMIN_KYB_REVIEW: '/admin/kyb/:hospitalId',
  ADMIN_PLANS: '/admin/plans',
}

export const appointmentPath = (id) => `/appointments/${id}`

export const visitPath = (id) => `/appointments/${id}/visit`

export const prescriptionPath = (id) => `/pharmacy/prescriptions/${id}`

export const medicinePath = (id) => `/medicines/${id}`

export const labOrderPath = (id) => `/lab/orders/${id}`

export const billPath = (id) => `/bills/${id}`

export const doctorPath = (id) => `/doctors/${id}`

export const adminKybReviewPath = (hospitalId) => `/admin/kyb/${hospitalId}`
