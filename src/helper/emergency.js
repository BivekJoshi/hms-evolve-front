import { GENDER_LABELS } from '../constants/booking.js'
import { describeAge } from '../utils/hospitalTime.js'
import { formatMinutes } from '../utils/format.js'

const MINUTE = 60 * 1000

/** Enough to tell two patients with one name apart. */
export const describeArriving = (patient) =>
  [`No. ${patient.patientNo}`, GENDER_LABELS[patient.gender], describeAge(patient), patient.phone, patient.address, patient.diedAt && 'Died'].filter(Boolean).join(' · ')

/** "Male, about 40": of somebody unknown the age is a guess. */
export const describePerson = ({ patient, roughAge }) => [GENDER_LABELS[patient.gender], describeAge(patient) ?? (roughAge !== null && roughAge !== undefined && `about ${roughAge}`)].filter(Boolean).join(', ')

/** While a stay only waits for a bed it is the front desk's: nurses and doctors find the patient here. */
export const canOpenStay = (can, { status }) => can('admission:view') && (status !== 'REQUESTED' || !can('vitals:record'))

export const minutesSince = (moment, now) => Math.max(0, Math.floor((now - new Date(moment)) / MINUTE))

/** "Overdue by 5 min", or null while there is time or nobody set a target. */
export const sayOverdue = ({ dueAt }, now) => (dueAt && new Date(dueAt) <= now ? `Overdue by ${formatMinutes(minutesSince(dueAt, now))}` : null)

export const triageLabel = ({ priority }) => (priority ? 'Look again' : 'First look')
