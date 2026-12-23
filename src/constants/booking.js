// Mirrors the backend's rules in services/hospital/{staff,doctor,patient,appointment}.service.js.
import { HOSPITAL_ROLES, ROLE_LABELS } from './roles.js'

export const APPOINTMENT_STATUS = {
  BOOKED: { label: 'Booked', color: 'default' },
  CHECKED_IN: { label: 'Waiting', color: 'warning' },
  COMPLETED: { label: 'Completed', color: 'success' },
  CANCELLED: { label: 'Cancelled', color: 'error' },
  NO_SHOW: { label: 'No-show', color: 'error' },
}

/** Beside the status: what the desk has to know before checking somebody in. */
export const APPOINTMENT_MARKS = {
  DOCTOR_AWAY: { label: 'Doctor away', color: 'warning' },
  DIED: { label: 'Died', color: 'default' },
}

/** What can be answered when the server asks first, by the code of its refusal (components/booking/Refusal.jsx). */
export const ANYWAY = {
  BOOK: { ALREADY_BOOKED: 'Book anyway' },
  WALK_IN: { ALREADY_BOOKED: 'Give another token', DOCTOR_NOT_IN: 'Give a token anyway' },
  CHECK_IN: { DOCTOR_AWAY: 'Check in anyway' },
  RESCHEDULE: { FULL_FEE_PAID: 'Keep the full fee' },
  CHANGE_DOCTOR: { DOCTOR_NOT_IN: 'Change the doctor anyway', FULL_FEE_PAID: 'Keep the full fee' },
  ORDER: { ALREADY_ORDERED: 'Order again' },
  SELL_PACKAGE: { ALREADY_ORDERED: 'Sell it anyway' },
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

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

/** Refusals of a second record that may be overruled: it may be somebody else after all. */
export const MAYBE_SAME = ['SAME_BIRTHDAY', 'SAME_OLD_NUMBER']

export const PATIENT_FIELDS = [
  { name: 'name', label: 'Full name', required: true, full: true },
  { name: 'gender', label: 'Gender', type: 'select', options: GENDERS, required: true },
  { name: 'dateOfBirth', label: 'Date of birth', type: 'date', bothCalendars: true },
  { name: 'phone', label: 'Phone', type: 'tel' },
  { name: 'address', label: 'Address' },
  { name: 'bloodGroup', label: 'Blood group', type: 'select', options: [{ value: '', label: 'Not known' }, ...BLOOD_GROUPS.map((group) => ({ value: group, label: group }))] },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'nationalId', label: 'Identity card no.', full: true, hint: 'Citizenship or national ID. It shows when somebody is already registered' },
  { name: 'oldNumber', label: 'Old number', full: true, hint: 'From your registers or the program you had before, if they have one' },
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

/** Where a doctor stands today (helper/doctor.js). */
export const DOCTOR_TODAY = {
  AWAY: { label: 'Away', color: 'warning' },
  WORKING: { label: 'Sees patients today', color: 'success' },
  OFF: { label: 'Not working today', color: 'default' },
}

export const ROOM_FIELD = { name: 'room', label: 'Room', hint: 'Shown in the waiting room when a patient is called' }

export const doctorFields = (departments) => [
  ...STAFF_DETAILS,
  { name: 'departmentId', label: 'Department', type: 'select', options: [{ value: '', label: 'None' }, ...departments.map(({ id, name }) => ({ value: String(id), label: name }))] },
  { name: 'specialty', label: 'Specialty', hint: 'For example, Cardiologist' },
  { name: 'qualification', label: 'Qualification', hint: 'For example, MBBS, MD' },
  { name: 'registrationNo', label: 'Council registration number' },
  ROOM_FIELD,
  { name: 'slotMinutes', label: 'Minutes per appointment', type: 'number', min: 5, required: true, hint: 'Times already booked stay as they are' },
  { name: 'consultationFee', label: 'Consultation fee (NPR)', type: 'number', min: 0, step: 0.01, required: true, full: true, hint: 'Before tax. 0 means free. A new fee also counts for booked patients who have not paid yet.' },
  { name: 'followUpDays', label: 'Follow-up within (days)', type: 'number', min: 1, max: 365, hint: 'Days after the last full visit to this doctor. Leave both empty and every visit costs the full fee.' },
  { name: 'followUpFee', label: 'Follow-up fee (NPR)', type: 'number', min: 0, step: 0.01, hint: 'Before tax. 0 means free.' },
]

export const TIME_OFF_FIELDS = [
  { name: 'startsAt', label: 'From', type: 'datetime-local', required: true },
  { name: 'endsAt', label: 'Until', type: 'datetime-local', required: true },
  { name: 'reason', label: 'Reason', full: true, hint: 'Optional. Only staff see it.' },
]

/** "K7QM4XPA" -> "K7QM-4XPA", easier to read out. */
export const showCode = (code) => `${code.slice(0, 4)}-${code.slice(4)}`
