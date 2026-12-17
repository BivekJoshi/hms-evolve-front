import { describeWeek } from './site.js'
import { formatMoney } from '../utils/format.js'
import { hospitalDay } from '../utils/hospitalTime.js'

const range = (values, show) => {
  const [low, high] = [Math.min(...values), Math.max(...values)]
  return low === high ? show(low) : `${show(low)} – ${show(high)}`
}

const keyOf = (doctor) => doctor.department?.id ?? 'none'

/**
 * The departments that have doctors, `[{ key, name, doctors }]`, by name. Doctors
 * without a department come last, together: they can be booked too.
 */
export function bookableDepartments(doctors) {
  const groups = new Map()
  for (const doctor of doctors) {
    const key = keyOf(doctor)
    if (!groups.has(key)) groups.set(key, { key, name: doctor.department?.name, doctors: [] })
    groups.get(key).doctors.push(doctor)
  }
  const others = groups.get('none')
  if (others) others.name = groups.size === 1 ? 'All doctors' : 'Other doctors'
  return [...groups.values()].sort((a, b) => (a === others) - (b === others) || a.name.localeCompare(b.name))
}

/** What a visit costs: "Consultation fee NPR 500 – NPR 800". Each doctor has their own fee. */
export function describeFee(doctors) {
  const fees = doctors.map((doctor) => doctor.consultationFee)
  if (Math.max(...fees) === 0) return 'No consultation fee'
  return `Consultation fee ${Math.min(...fees) === 0 ? `up to ${formatMoney(Math.max(...fees))}` : range(fees, formatMoney)}`
}

/** "3 doctors · 15 min per visit" */
export const describeDepartment = ({ doctors }) =>
  `${doctors.length === 1 ? '1 doctor' : `${doctors.length} doctors`} · ${range(doctors.map((doctor) => doctor.slotMinutes), String)} min per visit`

/** Whether somebody can be checked in today: booked for today, or late after they were marked as not having come. */
export const canCheckIn = ({ status, startsAt, patient }) => (status === 'BOOKED' || status === 'NO_SHOW') && hospitalDay(startsAt) === hospitalDay() && !patient.diedAt

/** "12" and "Room 12" are both typed as the room: say "Room 12" for either. */
export const sayRoom = (room) => room && `Room ${room.replace(/^room\s+/i, '')}`

/** The lines under a doctor's name: what a visit costs, what they trained as and where they sit, and when they see patients. */
export const describeDoctor = ({ qualification, room, slotMinutes, hours, consultationFee }) => [
  `${describeFee([{ consultationFee }])} · ${slotMinutes} min per visit`,
  ...[[qualification, sayRoom(room)].filter(Boolean).join(' · ')].filter(Boolean),
  ...(hours.length ? describeWeek(hours).map(({ days, times }) => `${days}, ${times.join(' and ')}`) : ['No working hours yet, so no times to book']),
]
