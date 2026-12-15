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
  PATIENT_INSURANCE: '/patients/:patientId/insurance',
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
  ADMISSIONS: '/admissions',
  ADMISSION: '/admissions/:admissionId',
  BEDS: '/beds',
  DEPOSITS: '/deposits',
  DEPOSIT: '/deposits/:patientId',
  BILLS: '/bills',
  BILL: '/bills/:billId',
  BILLING_SETUP: '/billing-setup',
  INSURERS: '/insurers',
  REPORTS: '/reports',
  STAFF: '/staff',
  ADMIN_KYB: '/admin/kyb',
  ADMIN_KYB_REVIEW: '/admin/kyb/:hospitalId',
  ADMIN_PLANS: '/admin/plans',
  ADMIN_DEMOS: '/admin/demo-requests',
}

export const appointmentPath = (id) => `/appointments/${id}`

export const visitPath = (id) => `/appointments/${id}/visit`

export const prescriptionPath = (id) => `/pharmacy/prescriptions/${id}`

export const medicinePath = (id) => `/medicines/${id}`

export const labOrderPath = (id) => `/lab/orders/${id}`

export const admissionPath = (id) => `/admissions/${id}`

/** The pharmacy counter, for a patient on the ward. */
export const wardSalePath = (admissionId) => `/pharmacy/sale?admission=${admissionId}`

export const patientInsurancePath = (patientId) => `/patients/${patientId}/insurance`

export const depositPath = (patientId) => `/deposits/${patientId}`

export const billPath = (id) => `/bills/${id}`

export const doctorPath = (id) => `/doctors/${id}`

export const adminKybReviewPath = (hospitalId) => `/admin/kyb/${hospitalId}`
