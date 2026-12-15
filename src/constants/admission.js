// Mirrors the backend's rules in services/hospital/{admission,ward,admissionCare}.service.js.

/** Where patients stand, as the list's tabs. READY is part of ADMITTED: the doctor has written the discharge summary. */
export const ADMISSION_LISTS = {
  ADMITTED: 'In the hospital',
  REQUESTED: 'Waiting for a bed',
  READY: 'Ready to go home',
  DISCHARGED: 'Discharged',
}

export const ADMISSION_STATUS = {
  REQUESTED: { label: 'Waiting for a bed', color: 'warning' },
  ADMITTED: { label: 'Admitted', color: 'info' },
  READY: { label: 'Ready to go home', color: 'success' },
  UNPAID: { label: 'Final bill to be made again', color: 'error' },
  DISCHARGED: { label: 'Discharged', color: 'default' },
  CANCELLED: { label: 'Cancelled', color: 'default' },
}

/** The status to show. `paidBill` is only there for people who deal with money. */
export function statusOf({ status, readyAt, paidBill }) {
  if (status === 'ADMITTED' && readyAt) return 'READY'
  return status === 'DISCHARGED' && paidBill === null ? 'UNPAID' : status
}

/** "General, bed 2" */
export const describeBed = ({ wardName, bedName }) => `${wardName}, bed ${bedName}`

export const BED_REQUEST_FIELDS = [{ name: 'note', label: 'Note for the front desk', full: true, hint: 'Optional. For example, a private room. Nothing medical.' }]

export const CANCEL_STAY_FIELDS = [{ name: 'reason', label: 'Reason', full: true, hint: 'Optional' }]

const price = (name, label, hint) => ({ name, label, type: 'number', min: 0, step: 0.01, hint })

export const WARD_FIELDS = [
  { name: 'name', label: 'Ward', required: true, full: true, hint: 'For example, General, ICU or Private rooms' },
  { ...price('dailyPrice', 'Price of a bed per day (NPR)', 'Before tax. Patients already here keep their price'), required: true },
  price('deposit', 'Usual deposit (NPR)', 'Suggested when a patient is admitted'),
]

export const BED_COUNT_FIELD = { name: 'bedCount', label: 'How many beds', type: 'number', min: 1, required: true, hint: 'They are numbered 1, 2, 3… and can be renamed' }

export const ADD_BEDS_FIELDS = [{ name: 'count', label: 'How many more beds', type: 'number', min: 1, required: true }]

export const BED_FIELDS = [{ name: 'name', label: 'Bed', required: true, full: true, hint: 'What is written on it, such as 1 or A-3' }]
