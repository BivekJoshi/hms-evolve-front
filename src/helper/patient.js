import { GENDER_LABELS } from '../constants/booking.js'
import { ageFrom } from '../utils/hospitalTime.js'

/** Who a patient is, for the top of a page about them (components/common/RecordHeader.jsx). */
export function patientFacts({ patientNo, dateOfBirth, gender }) {
  const age = ageFrom(dateOfBirth)
  return [
    ['Patient no.', patientNo],
    ['Age', age === null ? null : `${age} years`],
    ['Gender', GENDER_LABELS[gender]],
  ]
}
