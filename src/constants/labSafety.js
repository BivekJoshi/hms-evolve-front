// Mirrors the backend's rules in services/hospital/{criticalResult,labControl,sendOut}.service.js.

export const CRITICAL_STATUS = {
  OPEN: { label: 'Not answered', color: 'error' },
  SEEN: { label: 'Seen by a doctor', color: 'success' },
  TOLD: { label: 'Told by phone', color: 'success' },
  REPLACED: { label: 'Corrected', color: 'default' },
}

export const DOCTOR_ANSWER_FIELDS = [{ name: 'answer', label: 'What you do about it', required: true, full: true, multiline: true, minRows: 2 }]

export const PHONE_FIELDS = [
  { name: 'toldName', label: 'Who you told', required: true, full: true, hint: 'For example, Nurse Maya, Ward 2' },
  { name: 'repeated', label: 'They repeated the result back to me', type: 'checkbox', required: true, full: true },
  { name: 'answer', label: 'Note', full: true },
]

export const VERDICTS = {
  OK: { label: 'Fine', color: 'success' },
  WARNING: { label: 'Look again', color: 'warning' },
  OUT: { label: 'Off', color: 'error' },
}

/** What each rule saw. SD is how far measurements normally spread. */
export const CONTROL_RULES = {
  '1-2s': 'More than 2 SD off',
  '1-3s': 'More than 3 SD off',
  '2-2s': 'Twice more than 2 SD off, to the same side',
  'R-4s': 'Once far above and once far below',
  '4-1s': 'Four times more than 1 SD off, to the same side',
  '10x': 'Ten times on the same side',
}

export const CONTROL_STATUS = {
  OUT: { label: 'Off', color: 'error' },
  DUE: { label: 'Run it today', color: 'warning' },
  WARNING: { label: 'Look again', color: 'warning' },
  OK: { label: 'Fine', color: 'success' },
  EXPIRED: { label: 'Expired', color: 'default' },
  OFF: { label: 'Switched off', color: 'default' },
}

/** The one thing to know about a control: the worst that is true of it. */
export function controlStatus({ isActive, isExpired, isDue, targets }) {
  if (!isActive) return 'OFF'
  if (isExpired) return 'EXPIRED'
  const last = targets.map((target) => target.runs[0]?.verdict)
  if (last.includes('OUT')) return 'OUT'
  if (isDue) return 'DUE'
  return last.includes('WARNING') ? 'WARNING' : 'OK'
}

export const OUTSIDE_LAB_FIELDS = [
  { name: 'name', label: 'Name', required: true, full: true },
  { name: 'phone', label: 'Phone', type: 'tel' },
  { name: 'address', label: 'Address' },
]

export const SEND_OUT_STATUS = {
  SENT: { label: 'Away', color: 'info' },
  BACK: { label: 'Back', color: 'success' },
  CANCELLED: { label: 'Cancelled', color: 'default' },
}

const TEST = 'test-'

/** For sending some of an order's `tests` to one of the `labs`. */
export const sendOutFields = (labs, tests) => [
  { name: 'labId', label: 'Laboratory', type: 'select', options: labs.filter((lab) => lab.isActive).map((lab) => ({ value: String(lab.id), label: lab.name })), required: true, full: true },
  ...tests.map((test) => ({ name: `${TEST}${test.id}`, label: test.name, type: 'checkbox', full: true })),
  { name: 'expectedOn', label: 'Results expected on', type: 'date' },
  { name: 'carrier', label: 'Who takes it' },
  { name: 'reference', label: 'Their number for it', full: true },
]

export const toSendOut = ({ labId, expectedOn, carrier, reference, ...ticks }) => ({
  labId: Number(labId),
  testIds: Object.keys(ticks).filter((name) => name.startsWith(TEST) && ticks[name]).map((name) => Number(name.slice(TEST.length))),
  expectedOn,
  carrier,
  reference,
})

export const CANCEL_SEND_OUT_FIELDS = [{ name: 'reason', label: 'Reason', required: true, full: true, hint: 'For example, They can’t do this test' }]
