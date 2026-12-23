import { tokens } from '../theme/tokens.js'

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

/**
 * A bed on the ward board, drawn like the one on the landing page: ink where
 * someone is, amber where they are about to leave, open and green where it is free.
 */
export const BED_LOOK = {
  taken: { label: 'Taken', fill: tokens.ink, border: tokens.ink, text: tokens.surface },
  ready: { label: 'Ready to go home', fill: tokens.amber, border: tokens.amber, text: tokens.onAmber },
  free: { label: 'Free', fill: tokens.goodTint, border: tokens.good, text: tokens.good },
  dirty: { label: 'To clean', fill: tokens.amberTint, border: tokens.amberInk, text: tokens.amberInk },
  cleaning: { label: 'Being cleaned', fill: tokens.lakeTint, border: tokens.lake, text: tokens.lake },
  off: { label: 'Not in use', fill: 'transparent', border: tokens.line, text: tokens.slate },
}

/** Empty, but not ready for the next patient yet (services/hospital/cleaning.service.js). */
const CLEANING_LOOK = { TO_CLEAN: 'dirty', BEING_CLEANED: 'cleaning' }

export function lookOf(bed, ward) {
  if (bed.patient) return bed.patient.isReady ? 'ready' : 'taken'
  if (!bed.isActive || !ward.isActive) return 'off'
  return CLEANING_LOOK[bed.cleaning] ?? 'free'
}

/** A bed that isn't clean is given only to whoever says so again. */
export const GIVE_BED_ANYWAY = { BED_NOT_CLEAN: 'Give this bed anyway' }

/** "General, bed 2" */
export const describeBed = ({ wardName, bedName }) => `${wardName}, bed ${bedName}`

/** How soon a bed is needed. */
export const BED_URGENCY = {
  ROUTINE: { label: 'Can wait', color: 'default' },
  URGENT: { label: 'Today', color: 'warning' },
  EMERGENCY: { label: 'At once', color: 'error' },
}

export const EXPECTED_DAYS_FIELD = { name: 'expectedDays', label: 'Days in the hospital', type: 'number', min: 1, hint: 'Roughly, if you can tell' }

export const BED_REQUEST_FIELDS = [
  { name: 'urgency', label: 'How soon', type: 'select', required: true, options: Object.entries(BED_URGENCY).map(([value, { label }]) => ({ value, label })) },
  EXPECTED_DAYS_FIELD,
  { name: 'note', label: 'Note for the front desk', full: true, hint: 'Optional. For example, a private room. Nothing medical.' },
]

/** How a stay ended. DIED follows from the death on the patient's record, so it isn't offered. */
export const STAY_OUTCOMES = { HOME: 'Went home', REFERRED: 'Sent to another hospital', AGAINST_ADVICE: 'Left against advice', LEFT: 'Left without telling anyone', DIED: 'Died', UNKNOWN: 'Not written down' }
export const LEAVING_AS = { HOME: 'Goes home', REFERRED: 'Goes to another hospital', AGAINST_ADVICE: 'Leaves against advice', LEFT: 'Left without telling anyone' }
/** What has to be said with it. */
export const OUTCOME_NOTES = { REFERRED: 'Which hospital, and why', AGAINST_ADVICE: 'Why they leave, and what you warned them of', LEFT: 'Note' }

/** The choice for a patient no nurse in particular looks after. */
export const NO_NURSE = '0'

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

/** What is done before a patient goes home (services/hospital/leaving.service.js). */
export const LEAVING_STEPS = {
  LINES_OUT: 'Drips, catheters and drains are out',
  MEDICINES_BACK: 'Leftover medicines are back at the pharmacy',
  EXPLAINED: 'Medicines and the next visit are explained',
  PAPERS_GIVEN: 'Summary, results and prescriptions are handed over',
  BELONGINGS: 'The patient has their belongings',
}

export const LEAVING_NOTE_FIELDS = [{ name: 'note', label: 'Note', full: true, hint: 'For example, Nothing was left over' }]
