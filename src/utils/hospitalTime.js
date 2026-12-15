/**
 * Appointment days and times, always on the hospital's clock (Nepal), even if
 * this computer is set to another time zone. Mirrors utils/localTime.js in the backend.
 */
const TIME_ZONE = 'Asia/Kathmandu'
const OFFSET = '+05:45'

const dayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const timeFormat = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, hour: 'numeric', minute: '2-digit' })
// en-CA writes dates as 2026-12-15, which is what date inputs use.
const inputDayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })

/** "Tue, 15 Dec 2026" */
export const formatDay = (value) => dayFormat.format(new Date(value))

/** "9:30 AM" */
export const formatTime = (value) => timeFormat.format(new Date(value))

/** The hospital's day for a date input: "2026-12-15". */
export const hospitalDay = (value = new Date()) => inputDayFormat.format(new Date(value))

/** Whether this moment has come. */
export const hasPassed = (value) => new Date(value) <= new Date()

/** A datetime-local input's value, meant as hospital time, as the moment it is. */
export const toMoment = (localValue) => new Date(`${localValue}:00${OFFSET}`).toISOString()

/** Age in whole years from "1990-04-13", or null. */
export function ageFrom(dateOfBirth) {
  if (!dateOfBirth) return null
  const today = hospitalDay()
  const hadBirthday = today.slice(5) >= dateOfBirth.slice(5)
  return Number(today.slice(0, 4)) - Number(dateOfBirth.slice(0, 4)) - (hadBirthday ? 0 : 1)
}
