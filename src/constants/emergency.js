import { EXPECTED_DAYS_FIELD } from './admission.js'
import { GENDERS } from './booking.js'
import { VITALS_FIELDS } from './visit.js'

// Mirrors the backend's services/hospital/emergency*.service.js.

/** The same five colours on every screen and in the dark, so they are not the theme's. */
export const PRIORITIES = {
  1: { label: 'At once', ground: '#c62828', ink: '#fff' },
  2: { label: 'Very urgent', ground: '#c24e00', ink: '#fff' },
  3: { label: 'Urgent', ground: '#f6c500', ink: '#1d1b10' },
  4: { label: 'Less urgent', ground: '#2e7d32', ink: '#fff' },
  5: { label: 'Can wait', ground: '#1565c0', ink: '#fff' },
}

export const CAME_BY = { WALKED: 'Walked in', AMBULANCE: 'By ambulance', POLICE: 'With the police', REFERRED: 'Sent by another hospital' }

export const OUTCOMES = {
  HOME: { label: 'Went home', color: 'success' },
  ADMITTED: { label: 'Admitted', color: 'info' },
  REFERRED: { label: 'Sent to another hospital', color: 'info' },
  LEFT_UNSEEN: { label: 'Left without being seen', color: 'warning' },
  AGAINST_ADVICE: { label: 'Left against advice', color: 'warning' },
  DIED: { label: 'Died', color: 'default' },
}
export const OUTCOME_LABELS = Object.fromEntries(Object.entries(OUTCOMES).map(([key, { label }]) => [key, label]))

export const EMERGENCY_MARKS = {
  UNKNOWN: { label: 'Not identified', color: 'warning' },
  POLICE: { label: 'Police case', color: 'error' },
  DIED: { label: 'Died', color: 'default' },
}

const options = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }))

const POLICE_FIELDS = [
  { name: 'isPoliceCase', label: 'This may be a police case', type: 'checkbox', full: true, hint: 'An accident, violence or poisoning' },
  { name: 'policeNo', label: 'Police number', hint: 'If they gave one', when: (values) => values.isPoliceCase },
]
const placeField = (places) => ({ name: 'place', label: 'Where they are', suggestions: places, hint: 'A bed or a chair' })

/** Who came: somebody with a record, a new patient, or nobody knows. */
export const WHO = { KNOWN: 'Has a record', NEW: 'New patient', UNKNOWN: 'Not known' }
export const WHO_FIELDS = {
  KNOWN: [],
  NEW: [
    { name: 'name', label: 'Full name', required: true, full: true },
    { name: 'gender', label: 'Gender', type: 'select', options: GENDERS, required: true },
    { name: 'dateOfBirth', label: 'Date of birth', type: 'date', bothCalendars: true },
    { name: 'phone', label: 'Phone', type: 'tel' },
    { name: 'address', label: 'Address' },
  ],
  UNKNOWN: [
    { name: 'gender', label: 'Gender', type: 'select', options: GENDERS, required: true },
    { name: 'roughAge', label: 'About how old', type: 'number', min: 0 },
  ],
}

export const arrivalFields = (places, coming) => [
  { name: 'complaint', label: 'What is wrong', required: true, full: true, hint: 'In a few words. The front desk can read it.' },
  { name: 'cameBy', label: 'How they came', type: 'select', options: options(CAME_BY), required: true },
  ...(coming.length
    ? [{ name: 'tripId', label: 'Which ambulance', type: 'select', when: (values) => values.cameBy === 'AMBULANCE', options: [{ value: '', label: 'Not one of ours' }, ...coming.map((trip) => ({ value: String(trip.id), label: `${trip.ambulance?.plateNo}, from ${trip.pickUp}` }))] }]
    : []),
  { name: 'broughtBy', label: 'Who came with them', hint: 'Name and phone' },
  placeField(places),
  { name: 'arrivedAt', label: 'When', type: 'datetime-local', hint: 'Leave empty for now' },
  ...POLICE_FIELDS,
]

/** The police number may come days later; where they lie means nothing once they have left. */
export const detailFields = ({ places, isStillThere, isPoliceCase }) => [
  ...(isStillThere ? [placeField(places)] : []),
  { name: 'broughtBy', label: 'Who came with them' },
  ...POLICE_FIELDS,
  ...(isPoliceCase ? [{ name: 'reason', label: 'Why it is no police case', required: true, full: true, hint: 'What stood here stays to be seen', when: (values) => !values.isPoliceCase }] : []),
]
export const detailPayload = ({ isStillThere }, { place, reason, ...values }) => ({ ...values, ...(isStillThere && { place }), ...(!values.isPoliceCase && reason && { reason }) })

export const TRIAGE_FIELDS = [
  { name: 'priority', label: 'How urgent', type: 'select', required: true, full: true, options: Object.entries(PRIORITIES).map(([value, { label }]) => ({ value, label: `${value}  ${label}` })) },
  { name: 'note', label: 'What you see', full: true, multiline: true, maxLength: 500 },
  ...VITALS_FIELDS,
]

const NOTE_LABEL = { REFERRED: 'Which hospital, and why', AGAINST_ADVICE: 'Why they leave' }
const ENDS_AS = { HOME: 'Goes home', ADMITTED: 'Stays in the hospital', REFERRED: 'Goes to another hospital', AGAINST_ADVICE: 'Leaves against advice', LEFT_UNSEEN: 'Left without being seen', DIED: 'Died' }

/** How it ended. Only a doctor can say more than that somebody left. */
export const endFields = (isDoctor) => [
  { name: 'outcome', label: 'How it ended', type: 'select', required: true, full: true, options: options(isDoctor ? ENDS_AS : { LEFT_UNSEEN: ENDS_AS.LEFT_UNSEEN }) },
  ...Object.entries(NOTE_LABEL).map(([outcome, label]) => ({ name: `note${outcome}`, label, required: true, full: true, maxLength: 255, when: (values) => values.outcome === outcome })),
  { name: 'note', label: 'Note', full: true, maxLength: 255, when: (values) => values.outcome === 'HOME' || values.outcome === 'LEFT_UNSEEN' },
  { ...EXPECTED_DAYS_FIELD, when: (values) => values.outcome === 'ADMITTED' },
  { name: 'bedNote', label: 'Note for the front desk', full: true, hint: 'For example, a private room. Nothing medical.', when: (values) => values.outcome === 'ADMITTED' },
]

/** Only what belongs to the outcome that was chosen in the end. */
export function endPayload({ outcome, note, bedNote, expectedDays, ...values }) {
  if (outcome === 'ADMITTED') return { outcome, bedNote, ...(expectedDays && { expectedDays: Number(expectedDays) }) }
  return { outcome, note: values[`note${outcome}`] ?? note }
}

export const TAKE_BACK_FIELDS = [{ name: 'reason', label: 'What was wrong', required: true, full: true, hint: 'What stood here stays to be seen' }]
