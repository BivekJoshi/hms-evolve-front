// Mirrors the backend's rules in services/hospital/{staff,doctor,patient,appointment}.service.js.
import { HOSPITAL_ROLES, ROLE_LABELS } from './roles.js'

export const APPOINTMENT_STATUS = {
  BOOKED: { label: 'Booked', color: 'default' },
  CHECKED_IN: { label: 'Waiting', color: 'warning' },
  COMPLETED: { label: 'Completed', color: 'success' },
  CANCELLED: { label: 'Cancelled', color: 'error' },
  NO_SHOW: { label: 'No-show', color: 'error' },
}

export const STAFF_STATUS = {
  true: { label: 'Active', color: 'success' },
  false: { label: 'Switched off', color: 'default' },
}

export const DEPARTMENT_STATUS = {
  true: { label: 'In use', color: 'success' },
  false: { label: 'Turned off', color: 'default' },
}

/** Indexed by weekday: 0 = Sunday, as the backend counts. */
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const GENDERS = [
  { value: 'FEMALE', label: 'Female' },
  { value: 'MALE', label: 'Male' },
  { value: 'OTHER', label: 'Other' },
]

export const GENDER_LABELS = Object.fromEntries(GENDERS.map((gender) => [gender.value, gender.label]))

export const ROLE_OPTIONS = HOSPITAL_ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] }))

export const PATIENT_FIELDS = [
  { name: 'name', label: 'Full name', required: true, full: true },
  { name: 'gender', label: 'Gender', type: 'select', options: GENDERS, required: true },
  { name: 'dateOfBirth', label: 'Date of birth', type: 'date' },
  { name: 'phone', label: 'Phone', type: 'tel' },
  { name: 'address', label: 'Address' },
]

const STAFF_DETAILS = [
  { name: 'name', label: 'Full name', required: true },
  { name: 'phone', label: 'Phone', type: 'tel' },
]
const STAFF_ROLE = { name: 'role', label: 'Role', type: 'select', options: ROLE_OPTIONS, required: true }

export const NEW_STAFF_FIELDS = [
  ...STAFF_DETAILS,
  { name: 'email', label: 'Email', type: 'email', required: true, hint: 'They sign in with this address' },
  STAFF_ROLE,
  { name: 'password', label: 'First password', type: 'password', required: true, minLength: 8, full: true, hint: 'At least 8 characters. Give it to them in person; they can change it on their account page.' },
]

export const EDIT_STAFF_FIELDS = [
  ...STAFF_DETAILS,
  STAFF_ROLE,
  { name: 'password', label: 'New password', type: 'password', minLength: 8, hint: 'Leave blank to keep the current one. Setting it signs them out.' },
]

/** Your own role and password aren't changed here: see the account page. */
export const EDIT_SELF_FIELDS = STAFF_DETAILS

export const TIME_OFF_FIELDS = [
  { name: 'startsAt', label: 'From', type: 'datetime-local', required: true },
  { name: 'endsAt', label: 'Until', type: 'datetime-local', required: true },
  { name: 'reason', label: 'Reason', full: true, hint: 'Optional. Only staff see it.' },
]

/** "K7QM4XPA" -> "K7QM-4XPA", easier to read out. */
export const showCode = (code) => `${code.slice(0, 4)}-${code.slice(4)}`
