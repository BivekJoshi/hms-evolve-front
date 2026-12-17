import { ROLE_LABELS, HOSPITAL_ROLES } from './roles.js'

// Mirrors the backend's rules in services/hospital/{task,reminder,audit,notice}.service.js.

const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }))

// Tasks

export const taskLists = (role) => ({
  MINE: { label: 'To do', empty: 'Nothing to do. Tasks people give you show up here.' },
  ROLE: { label: `For any ${ROLE_LABELS[role].toLowerCase()}`, empty: 'Nothing is waiting for someone of your role.' },
  GIVEN: { label: 'Given to others', empty: 'You have no open tasks with others.' },
  CLOSED: { label: 'Finished', empty: 'Nothing finished yet.' },
})

export const TASK_STATUS = {
  DONE: { label: 'Done', color: 'success' },
  CANCELLED: { label: 'Not done', color: 'default' },
}

const receiverField = (people, myId) => ({
  name: 'to',
  label: 'For',
  type: 'choice',
  required: true,
  full: true,
  options: [
    ...HOSPITAL_ROLES.map((role) => ({ value: `role:${role}`, label: `Any ${ROLE_LABELS[role].toLowerCase()}`, group: 'Whoever takes it' })),
    ...people.map(({ id, name, role }) => ({ value: `user:${id}`, label: id === myId ? `${name} (me)` : `${name}, ${ROLE_LABELS[role].toLowerCase()}`, group: 'One person' })),
  ],
})

/** "role:NURSE" or "user:12" as the backend takes it. */
export const toReceiver = (to) => {
  const [kind, value] = to.split(':')
  return kind === 'role' ? { role: value } : { assigneeId: Number(value) }
}

export const taskFields = (people, myId) => [
  { name: 'title', label: 'What to do', required: true, full: true },
  receiverField(people, myId),
  { name: 'dueOn', label: 'By', type: 'date' },
  { name: 'isUrgent', label: 'Urgent', type: 'checkbox' },
  { name: 'note', label: 'Note', multiline: true, minRows: 2, full: true },
]

export const passFields = (people, myId) => [receiverField(people.filter((person) => person.id !== myId), myId)]

export const DONE_FIELDS = [{ name: 'result', label: 'What came of it', multiline: true, minRows: 2, full: true, hint: 'Whoever gave you the task is told' }]
export const NOT_DONE_FIELDS = [{ name: 'result', label: 'Why not', required: true, multiline: true, minRows: 2, full: true, hint: 'Whoever gave the task is told' }]

// Patients to phone

export const REMINDER_KINDS = {
  APPOINTMENT: { label: 'Booked next', about: 'Appointment', empty: 'Nobody left to phone about the next appointments.' },
  FOLLOW_UP: { label: 'Asked to come back', about: 'Coming back', empty: 'Everyone due back has a booking or was phoned.' },
  VACCINATION: { label: 'Vaccination due', about: 'Vaccination', empty: 'No vaccinations due this week.' },
}

export const CALL_OUTCOMES = {
  REACHED: { label: 'Reached', color: 'success' },
  NO_ANSWER: { label: 'No answer', color: 'warning' },
  WRONG_NUMBER: { label: 'Wrong number', color: 'error' },
  DECLINED: { label: 'Not coming', color: 'default' },
}

export const CALL_FIELDS = [
  { name: 'outcome', label: 'What came of it', type: 'select', required: true, full: true, options: toOptions({ REACHED: 'Reached them', NO_ANSWER: 'No answer, try again later', DECLINED: 'Reached them, not coming', WRONG_NUMBER: 'Wrong number' }) },
  { name: 'note', label: 'Note', full: true },
]

// Who did what

export const AUDIT_KINDS = {
  CHANGED: { label: 'Change', color: 'info' },
  OPENED: { label: 'Opened', color: 'default' },
  SIGNED_IN: { label: 'Sign-in', color: 'success' },
  SIGN_IN_FAILED: { label: 'Failed sign-in', color: 'error' },
}
export const AUDIT_FILTERS = { '': 'Everything', CHANGED: 'Changes', OPENED: 'Records opened', SIGNED_IN: 'Sign-ins', SIGN_IN_FAILED: 'Failed sign-ins' }
