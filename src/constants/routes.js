export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  /** Where a signed-in person arrives from another address, with a ticket behind the #. */
  ENTER: '/enter',
  ACCOUNT: '/account',
  KYB: '/kyb',
  DASHBOARD: '/dashboard',
  APPOINTMENTS: '/appointments',
  NEW_APPOINTMENT: '/appointments/new',
  APPOINTMENT: '/appointments/:appointmentId',
  /** The desk scans the ticket of a patient who has arrived. */
  CHECK_IN: '/check-in',
  VISIT: '/appointments/:appointmentId/visit',
  PATIENTS: '/patients',
  PATIENT: '/patients/:patientId',
  REFERRALS: '/referrals',
  TASKS: '/tasks',
  REMINDERS: '/calls',
  AUDIT: '/audit',
  DOCTORS: '/doctors',
  DOCTOR: '/doctors/:doctorId',
  DEPARTMENTS: '/departments',
  PHARMACY: '/pharmacy',
  PHARMACY_SALE: '/pharmacy/sale',
  PRESCRIPTION: '/pharmacy/prescriptions/:consultationId',
  MEDICINES: '/medicines',
  MEDICINE: '/medicines/:medicineId',
  BATCH_PATIENTS: '/medicines/batches/:batchId',
  MEDICINE_SAFETY: '/medicine-safety',
  WRITE_OFFS: '/write-offs',
  REVIEWS: '/medicine-reviews',
  CONTROLLED: '/controlled-medicines',
  REGISTER: '/controlled-medicines/:medicineId',
  PURCHASES: '/purchases',
  NEW_PURCHASE: '/purchases/new',
  PURCHASE: '/purchases/:purchaseId',
  NEW_DELIVERY: '/deliveries/new',
  DELIVERY: '/deliveries/:deliveryId',
  SUPPLIERS: '/suppliers',
  SUPPLIER: '/suppliers/:supplierId',
  LAB: '/lab',
  LAB_ORDER: '/lab/orders/:orderId',
  LAB_TESTS: '/lab/tests',
  CRITICAL: '/lab/critical',
  CONTROLS: '/lab/controls',
  CONTROL: '/lab/controls/:controlId',
  SEND_OUTS: '/lab/sent-out',
  IMAGING: '/imaging',
  IMAGING_ORDER: '/imaging/orders/:imagingOrderId',
  IMAGING_STUDIES: '/imaging/studies',
  ADMISSIONS: '/admissions',
  ADMISSION: '/admissions/:admissionId',
  /** The screen on the waiting-room wall. Public. */
  BOARD: '/board/:boardCode',
  WAITING_ROOM: '/waiting-room',
  WARD_BOARD: '/ward-board',
  HANDOVERS: '/ward-board/:wardId/handovers',
  BEDS: '/beds',
  THEATRE: '/theatre',
  SURGERY: '/theatre/operations/:surgeryId',
  OPERATING_ROOMS: '/theatre/rooms',
  IMPLANTS: '/theatre/implants',
  DEPOSITS: '/deposits',
  DEPOSIT: '/deposits/:patientId',
  BILLS: '/bills',
  BILL: '/bills/:billId',
  BILLING_SETUP: '/billing-setup',
  INSURERS: '/insurers',
  LICENCES: '/licences',
  LETTERHEAD: '/letterhead',
  WEBSITE: '/website',
  WEBSITE_FRONT: '/website/front',
  WEBSITE_LOOK: '/website/look',
  WEBSITE_PAGES: '/website/pages',
  WEBSITE_PAGE: '/website/pages/:pageId',
  WEBSITE_POSTS: '/website/news',
  WEBSITE_NEW_POST: '/website/news/new',
  WEBSITE_POST: '/website/news/:postId',
  WEBSITE_FILES: '/website/files',
  WEBSITE_LINKS: '/website/links',
  WEBSITE_MESSAGES: '/website/messages',
  WEBSITE_PREVIEW: '/website/preview',
  WEBSITE_FAQS: '/website/faqs',
  WEBSITE_TESTIMONIALS: '/website/testimonials',
  EQUIPMENT: '/equipment',
  EQUIPMENT_ITEM: '/equipment/:equipmentId',
  REPORTS: '/reports',
  STAFF: '/staff',
  STAFF_MEMBER: '/staff/:staffId',
  MY_WORK: '/my-work',
  ROSTER: '/roster',
  ATTENDANCE: '/attendance',
  WORK_REPORTS: '/work-reports',
  LEAVE: '/leave',
  ACCOUNTS: '/accounts',
  BOOK_ACCOUNT: '/accounts/ledger/:bookAccountId',
  JOURNAL_ENTRY: '/accounts/entries/:journalId',
  NEW_JOURNAL_ENTRY: '/accounts/new-entry',
  PAYROLLS: '/payroll',
  PAYROLL: '/payroll/:payrollId',
  ADMIN_KYB: '/admin/kyb',
  ADMIN_KYB_REVIEW: '/admin/kyb/:hospitalId',
  ADMIN_PLANS: '/admin/plans',
  ADMIN_DEMOS: '/admin/demo-requests',
}

export const appointmentPath = (id) => `/appointments/${id}`

export const visitPath = (id) => `/appointments/${id}/visit`

export const prescriptionPath = (id) => `/pharmacy/prescriptions/${id}`

export const medicinePath = (id) => `/medicines/${id}`

/** Who got medicines of one batch. */
export const batchPatientsPath = (batchId) => `/medicines/batches/${batchId}`

/** The hospital's web page: one of its pages or its news to edit, and how a page looks before it is published. */
export const websitePagePath = (id) => `/website/pages/${id}`
export const websitePostPath = (id) => `/website/news/${id}`
export const previewPath = (path = '') => `/website/preview${path}`

export const equipmentPath = (id) => `/equipment/${id}`
export const labOrderPath = (id) => `/lab/orders/${id}`

export const controlPath = (id) => `/lab/controls/${id}`

export const registerPath = (medicineId) => `/controlled-medicines/${medicineId}`

export const imagingOrderPath = (id) => `/imaging/orders/${id}`

export const admissionPath = (id) => `/admissions/${id}`

export const purchasePath = (id) => `/purchases/${id}`
export const deliveryPath = (id) => `/deliveries/${id}`
export const newDeliveryPath = (orderId) => `/deliveries/new?order=${orderId}`
export const supplierPath = (id) => `/suppliers/${id}`

export const boardPath = (code) => `/board/${code}`

export const handoversPath = (wardId) => `/ward-board/${wardId}/handovers`
export const staffMemberPath = (id) => `/staff/${id}`

/** A part of the books (constants/accounts.js BOOK_VIEWS). */
export const booksPath = (view) => `/accounts?view=${view}`
export const ledgerPath = (id) => `/accounts/ledger/${id}`
export const entryPath = (id) => `/accounts/entries/${id}`
export const newEntryPath = (kind) => `/accounts/new-entry?kind=${kind}`

export const payrollPath = (id) => `/payroll/${id}`

export const surgeryPath = (id) => `/theatre/operations/${id}`

/** A stay, opened at its ward chart. */
export const wardChartPath = (id) => `/admissions/${id}?view=chart`

/** The pharmacy counter, for a patient on the ward. */
export const wardSalePath = (admissionId) => `/pharmacy/sale?admission=${admissionId}`

/** Who opened and changed this patient's record. */
export const patientAuditPath = (patientId) => `/audit?patientId=${patientId}`

/** A patient's record, opened at one of its parts (constants/record.js RECORD_GROUPS). */
export const patientPath = (patientId, view) => `/patients/${patientId}${view ? `?view=${view}` : ''}`

export const depositPath = (patientId) => `/deposits/${patientId}`

export const billPath = (id) => `/bills/${id}`

export const doctorPath = (id) => `/doctors/${id}`

/** One doctor's appointments: today's, or as `filters` say (`day`, `toDay`, `status`). */
export const doctorAppointmentsPath = (id, filters) => `/appointments?${new URLSearchParams({ doctor: id, ...filters })}`

export const adminKybReviewPath = (hospitalId) => `/admin/kyb/${hospitalId}`
