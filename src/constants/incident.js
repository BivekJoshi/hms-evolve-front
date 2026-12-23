import { ROLE_LABELS } from './roles.js'

// Mirrors the backend's rules in services/hospital/{incident,complaint}.service.js.

const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label: label.label ?? label }))
const longText = (name, label, more) => ({ name, label, required: true, full: true, multiline: true, minRows: 3, ...more })
const nobody = { value: '', label: 'Nobody' }
const toPeople = (people) => people.map(({ id, name, role }) => ({ value: String(id), label: `${name}, ${ROLE_LABELS[role].toLowerCase()}` }))

export const INCIDENT_KINDS = { FALL: 'Fall', WRONG_MEDICINE: 'Wrong medicine', NEEDLE_INJURY: 'Needle injury', EQUIPMENT: 'Equipment', VIOLENCE: 'Violence', OTHER: 'Something else' }
export const HARM = {
  NEAR_MISS: { label: 'It nearly happened', color: 'default' },
  NO_HARM: { label: 'Nobody was hurt', color: 'default' },
  SOME_HARM: { label: 'Somebody was hurt', color: 'warning' },
  SERIOUS_HARM: { label: 'Somebody was badly hurt', color: 'error' },
  DEATH: { label: 'Somebody died', color: 'error' },
}
export const INCIDENT_STATUS = { NEW: { label: 'New', color: 'warning' }, LOOKING: { label: 'Being looked into', color: 'info' }, CLOSED: { label: 'Closed', color: 'success' } }
export const INCIDENT_LISTS = {
  NEW: { label: 'New', empty: 'Nothing new was reported.' },
  LOOKING: { label: 'Being looked into', empty: 'Nothing is being looked into.' },
  CLOSED: { label: 'Closed', empty: 'Nothing was closed yet.' },
}
export const INCIDENT_STEPS = { ASSIGNED: 'Given to somebody', FINDING: 'Found', TASK: 'To do', CLOSED: 'Closed', REOPENED: 'Opened again' }

export const reportFields = (staff) => [
  { name: 'kind', label: 'What kind', type: 'select', required: true, options: toOptions(INCIDENT_KINDS) },
  { name: 'harm', label: 'How serious', type: 'select', required: true, options: toOptions(HARM) },
  { name: 'happenedAt', label: 'When it happened', type: 'datetime-local', required: true },
  { name: 'place', label: 'Where', required: true, hint: 'For example, Ward 2, bathroom' },
  longText('text', 'What happened', { hint: 'What you saw, not whose fault it was' }),
  { name: 'doneAtOnce', label: 'What was done at once', full: true, multiline: true, minRows: 2 },
  { name: 'patientNo', label: 'Patient number', hint: 'If it is about a patient' },
  { name: 'staffId', label: 'Staff it is about', type: 'choice', options: toPeople(staff), hint: 'An admin can read it too, but another one follows it up' },
  { name: 'isUnnamed', label: 'Report it without my name', type: 'checkbox', full: true, hint: 'Your name is not kept, and only the day it was sent. If few people were at work, what you write can still point to you. You won’t see here what comes of it' },
]

export const assignFields = (staff) => [{ name: 'assigneeId', label: 'Who looks into it', type: 'choice', required: true, full: true, options: toPeople(staff) }]
export const FINDING_FIELDS = [longText('text', 'What was found')]
export const CLOSE_INCIDENT_FIELDS = [longText('text', 'What is changed, so that it does not happen again', { hint: 'Whoever reported it reads this too' })]
export const REOPEN_FIELDS = [longText('text', 'Why it is opened again')]

// Complaints and praise

export const COMPLAINT_ABOUT = { WAITING: 'Waiting', STAFF: 'Staff', TREATMENT: 'Treatment', CLEANLINESS: 'Cleanliness', BILLING: 'Bills and prices', FOOD: 'Food', OTHER: 'Something else' }
export const COMPLAINT_LISTS = {
  OPEN: { label: 'Open', empty: 'No complaint is open.' },
  CLOSED: { label: 'Closed', empty: 'No complaint was closed yet.' },
  PRAISE: { label: 'Praise', empty: 'No praise was written down yet.' },
}
export const COMPLAINT_STATUS = { OPEN: { label: 'Open', color: 'warning' }, CLOSED: { label: 'Closed', color: 'success' }, PRAISE: { label: 'Praise', color: 'info' } }
export const complaintStatus = ({ isPraise, closedAt }) => (isPraise ? 'PRAISE' : closedAt ? 'CLOSED' : 'OPEN')
export const COMPLAINT_STEPS = { NOTE: 'Note', ANSWER: 'What they were told', CLOSED: 'Closed', REOPENED: 'Opened again' }

export const complaintFields = ({ staff, departments }) => [
  { name: 'isPraise', label: 'What it is', type: 'select', required: true, options: toOptions({ no: 'A complaint', yes: 'Praise' }) },
  { name: 'about', label: 'About', type: 'select', required: true, options: toOptions(COMPLAINT_ABOUT) },
  longText('text', 'What they said', { hint: 'In their words. Leave out illnesses and treatment as far as you can' }),
  { name: 'fromName', label: 'Who said it', hint: 'Blank if they won’t say' },
  { name: 'phone', label: 'Phone', type: 'tel' },
  { name: 'patientNo', label: 'Patient number', hint: 'If it is about a patient' },
  { name: 'departmentId', label: 'Department', type: 'select', options: [{ value: '', label: 'None' }, ...departments.map(({ id, name }) => ({ value: String(id), label: name }))] },
  { name: 'staffId', label: 'Staff it is about', type: 'select', options: [nobody, ...toPeople(staff)] },
]
export const toComplaint = ({ isPraise, staffId, departmentId, ...values }) => ({
  ...values,
  isPraise: isPraise === 'yes',
  staffId: Number(staffId) || null,
  departmentId: Number(departmentId) || null,
})
/** The forms for going on with a complaint. */
export const COMPLAINT_FORMS = {
  NOTE: { title: 'Add a note', fields: [longText('text', 'Note', { hint: 'Only the admins see it' })], submitLabel: 'Save note' },
  ANSWER: { title: 'What they were told', fields: [longText('text', 'What they were told, and how', { hint: 'Whoever took the complaint reads this too' })], submitLabel: 'Save answer' },
  CLOSED: { title: 'Close this complaint', fields: [longText('text', 'How it ended', { hint: 'Whoever took the complaint reads this too' })], submitLabel: 'Close' },
  REOPENED: { title: 'Open it again', fields: [longText('text', 'Why', { hint: 'Whoever took the complaint reads this too' })], submitLabel: 'Open again' },
}
