import { formatDay, formatTime, hasPassed, hospitalDay } from '../utils/hospitalTime.js'

/** Today's place in the week on the hospital's clock: 0 = Sunday. */
export const weekdayToday = () => new Date(hospitalDay()).getUTCDay()

/** The time off a doctor is in right now, if any. */
export const currentTimeOff = ({ timeOff }) => timeOff.find(({ startsAt, endsAt }) => hasPassed(startsAt) && !hasPassed(endsAt))

const isMidnight = (value) => formatTime(value) === formatTime('2026-01-01T00:00:00+05:45')

/** Whole days by their dates, "Sat, 26 Dec 2026 – Mon, 28 Dec 2026", and anything shorter with its times. */
export function describeTimeOff({ startsAt, endsAt }) {
  const from = formatDay(startsAt)
  const isFirstDay = (value) => hospitalDay(value) === hospitalDay(startsAt)
  if (isMidnight(startsAt) && isMidnight(endsAt)) {
    const last = new Date(endsAt).getTime() - 1 // it ends as the next day begins
    return isFirstDay(last) ? from : `${from} – ${formatDay(last)}`
  }
  return `${from}, ${formatTime(startsAt)} – ${isFirstDay(endsAt) ? '' : `${formatDay(endsAt)}, `}${formatTime(endsAt)}`
}

/** Where a doctor stands today, as a key of DOCTOR_TODAY (constants/booking.js). */
export function doctorToday(doctor) {
  if (currentTimeOff(doctor)) return 'AWAY'
  return doctor.hours.some(({ weekday }) => weekday === weekdayToday()) ? 'WORKING' : 'OFF'
}
