import { groupDigits } from '../utils/format.js'

// Mirrors the backend's rules in services/hospital/{labTest,labOrder,labWork}.service.js.

export const SAMPLE_TYPES = { BLOOD: 'Blood', URINE: 'Urine', STOOL: 'Stool', SPUTUM: 'Sputum', SWAB: 'Swab', OTHER: 'Other' }

export const LAB_STATUS = {
  UNPAID: { label: 'To pay', color: 'error' },
  WAITING: { label: 'Waiting for sample', color: 'warning' },
  SAMPLED: { label: 'Waiting for results', color: 'info' },
  DONE: { label: 'Done', color: 'success' },
  CANCELLED: { label: 'Cancelled', color: 'default' },
}

/** A visit's tests on the appointment list. */
export const LAB_PROGRESS = {
  TO_PAY: { label: 'Lab to pay', color: 'error' },
  IN_LAB: { label: 'In the lab', color: 'info' },
  READY: { label: 'Results ready', color: 'success' },
}

export const RESULT_FLAGS = { LOW: 'Low', HIGH: 'High', UNUSUAL: 'Unusual' }

/** "High, critical", or undefined when there is nothing to say. `flag` is judge()'s word. */
export const describeFlag = (flag, isCritical) => (isCritical ? [RESULT_FLAGS[flag], 'critical'].filter(Boolean).join(', ') : RESULT_FLAGS[flag])

export const REJECT_FIELDS = [{ name: 'reason', label: 'What is wrong with it', required: true, full: true, hint: 'For example, Clotted or Too little' }]

export const CANCEL_LAB_FIELDS = [{ name: 'reason', label: 'Reason', full: true, hint: 'Optional' }]

/** "12 – 15", "≥ 12", "≤ 5", "Negative", or "—". */
export function describeRange({ low, high, normalText }) {
  if (low !== null && high !== null) return `${groupDigits(low)} – ${groupDigits(high)}`
  if (low !== null) return `≥ ${groupDigits(low)}`
  if (high !== null) return `≤ ${groupDigits(high)}`
  return normalText || '—'
}
