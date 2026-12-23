// Mirrors the backend's rules in services/hospital/kyb.service.js.

export const HOSPITAL_TYPES = [
  { value: 'GENERAL', label: 'General hospital' },
  { value: 'SPECIALTY', label: 'Specialty hospital' },
  { value: 'TEACHING', label: 'Teaching hospital' },
  { value: 'COMMUNITY', label: 'Community hospital' },
  { value: 'NURSING_HOME', label: 'Nursing home' },
  { value: 'POLYCLINIC', label: 'Polyclinic' },
  { value: 'DIAGNOSTIC_CENTER', label: 'Diagnostic centre' },
]

/** The wizard's form steps. `full` spans both columns. */
export const KYB_FIELD_STEPS = [
  {
    id: 'hospital',
    title: 'Hospital',
    blurb: 'What patients call your hospital, and how it is registered with the authorities.',
    fields: [
      { name: 'hospitalName', label: 'Hospital name', required: true, maxLength: 255, hint: 'Patients see it on your web page and your papers' },
      { name: 'hospitalPhone', label: 'Phone number for patients', type: 'tel', maxLength: 50, hint: 'Also on your web page and your papers' },
      { name: 'legalName', label: 'Registered legal name', required: true, hint: 'As written on your registration certificate' },
      { name: 'hospitalType', label: 'Hospital type', type: 'select', options: HOSPITAL_TYPES, required: true },
      { name: 'bedCount', label: 'Number of beds', type: 'number', required: true },
      { name: 'registrationNo', label: 'Registration number', required: true },
      { name: 'licenseNo', label: 'Operating licence number', required: true, hint: 'From the licence that permits the hospital to operate' },
      { name: 'panVat', label: 'PAN / VAT number', required: true },
    ],
  },
  {
    id: 'address',
    title: 'Address',
    blurb: 'The registered address of the hospital. Patients see the street and city on your papers and your web page.',
    fields: [
      { name: 'street', label: 'Street address', required: true, full: true },
      { name: 'city', label: 'City', required: true },
      { name: 'province', label: 'Province' },
      { name: 'country', label: 'Country', required: true },
      { name: 'postalCode', label: 'Postal code' },
    ],
  },
  {
    id: 'contact',
    title: 'Authorized person',
    blurb: 'Who we contact about this verification, usually the director or administrator.',
    fields: [
      { name: 'authorizedPersonName', label: 'Full name', required: true },
      { name: 'designation', label: 'Designation', required: true, hint: 'For example, Medical director' },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'phone', label: 'Phone', type: 'tel', required: true },
    ],
  },
]

export const KYB_FIELDS = KYB_FIELD_STEPS.flatMap((step) => step.fields)

/** What stands on a hospital's papers and web page. After verification only a platform admin puts these right. */
export const PRINTED_FIELDS = ['hospitalName', 'hospitalType', 'panVat', 'street', 'city'].map((name) => ({ ...KYB_FIELDS.find((field) => field.name === name), hint: undefined, full: undefined }))

/** Fields of one bank account (form/BankAccountDialog.jsx). */
export const BANK_ACCOUNT_FIELDS = [
  { name: 'bankName', label: 'Bank name', required: true },
  { name: 'branch', label: 'Branch' },
  { name: 'accountName', label: 'Account name', required: true, hint: 'The name the account is held in' },
  { name: 'accountNo', label: 'Account number', required: true },
]

export const MAX_BANK_ACCOUNTS = 5

export const KYB_STEPS = [
  ...KYB_FIELD_STEPS.map((step) => ({ ...step, kind: 'fields' })),
  {
    id: 'bank',
    kind: 'bankAccounts',
    title: 'Bank accounts',
    blurb: 'Optional. Add each account you want payments settled into, and mark one as primary.',
  },
  {
    id: 'documents',
    kind: 'documents',
    title: 'Documents',
    blurb: 'Upload clear scans or photos. PDF, JPG or PNG, up to 5 MB each.',
  },
  {
    id: 'plan',
    kind: 'plan',
    title: 'Plan',
    blurb: 'Choose the subscription your hospital will be on once it is verified.',
  },
  {
    id: 'review',
    kind: 'review',
    title: 'Review',
    blurb: 'Check everything, then submit it for verification.',
  },
]

/** A step's position in the wizard, by id. */
export const stepIndexOf = (id) => KYB_STEPS.findIndex((step) => step.id === id)

export const DOCUMENT_TYPES = [
  { value: 'REGISTRATION', label: 'Registration certificate', required: true },
  { value: 'HEALTH_LICENSE', label: 'Operating licence', required: true },
  { value: 'PAN_VAT', label: 'PAN / VAT certificate' },
  { value: 'ID_PROOF', label: "Authorized person's ID", hint: 'Citizenship certificate or passport' },
  { value: 'BANK_PROOF', label: 'Bank proof', hint: 'A cheque or a letter from the bank' },
  { value: 'OTHER', label: 'Other documents' },
]

/** A required document: is a file there? */
export const DOCUMENT_STATUS = {
  true: { label: 'Uploaded', color: 'success' },
  false: { label: 'Required', color: 'warning' },
}

export const MAX_FILE_MB = 5
export const ACCEPTED_FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png']
export const ACCEPTED_FILE_INPUT = '.pdf,.jpg,.jpeg,.png'

export const KYB_STATUS = {
  NOT_STARTED: { label: 'Not started', color: 'default' },
  IN_PROGRESS: { label: 'In progress', color: 'info' },
  SUBMITTED: { label: 'Under review', color: 'warning' },
  APPROVED: { label: 'Verified', color: 'success' },
  REJECTED: { label: 'Changes requested', color: 'error' },
}

export const HOSPITAL_STATUS = {
  PENDING_KYB: { label: 'Verification pending', color: 'default' },
  KYB_SUBMITTED: { label: 'Under review', color: 'warning' },
  ACTIVE: { label: 'Active', color: 'success' },
  SUSPENDED: { label: 'Suspended', color: 'error' },
}

/** Admin queue tabs. `dateField` is the date that matters for that list. */
export const KYB_QUEUE_TABS = [
  { status: 'SUBMITTED', label: 'Waiting for review', dateLabel: 'Submitted', dateField: 'submittedAt', empty: 'No hospitals are waiting for review.' },
  { status: 'REJECTED', label: 'Sent back', dateLabel: 'Sent back', dateField: 'reviewedAt', empty: 'No hospitals have been sent back for changes.' },
  { status: 'APPROVED', label: 'Verified', dateLabel: 'Verified', dateField: 'reviewedAt', empty: 'No hospitals have been verified yet.' },
  { status: 'IN_PROGRESS', label: 'Still filling in', dateLabel: 'Last saved', dateField: 'updatedAt', empty: 'No hospitals are part-way through verification.' },
]
