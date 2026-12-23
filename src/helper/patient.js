import { GENDER_LABELS } from '../constants/booking.js'
import { admissionPath, appointmentPath, emergencyPath, surgeryPath, visitPath } from '../constants/routes.js'
import { ageFrom, describeAge } from '../utils/hospitalTime.js'

/** Who a patient is, for the top of a page about them (components/common/RecordHeader.jsx). */
export const patientFacts = (patient) => [
  ['Patient no.', patient.patientNo],
  ['Age', describeAge(patient)],
  ['Gender', GENDER_LABELS[patient.gender]],
]

/** An appointment, opened where this person works with it: nurses and doctors at the visit, if there was one. */
export const appointmentAddress = (can, { id, status }) => (can('vitals:record') && status !== 'CANCELLED' && status !== 'NO_SHOW' ? visitPath(id) : appointmentPath(id))

/** What an entry of the timeline opens. */
export function targetAddress(can, { target, code }) {
  if (!target) return null
  if (target.page === 'STAY') return can('admission:view') ? admissionPath(target.id) : null
  if (target.page === 'EMERGENCY') return can('emergency:view') ? emergencyPath(target.id) : null
  if (target.page === 'SURGERY') return can('surgery:view') ? surgeryPath(target.id) : null
  return appointmentAddress(can, { id: target.id, status: code })
}

const ADULT = 18

/**
 * Weight for height, from the latest of each (`readings`, newest first), or null. Not for
 * children: there the same number means something else at every age.
 */
export function bodyMass({ dateOfBirth }, readings) {
  const age = ageFrom(dateOfBirth)
  const weight = readings.find((row) => row.weight)?.weight
  const height = readings.find((row) => row.height)?.height
  if (!weight || !height || (age !== null && age < ADULT)) return null
  return (weight / (height / 100) ** 2).toFixed(1)
}
