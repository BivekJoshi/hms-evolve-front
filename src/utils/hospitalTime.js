/**
 * Appointment days and times, always on the hospital's clock (Nepal), even if
 * this computer is set to another time zone. Mirrors utils/localTime.js in the backend.
 */
const TIME_ZONE = 'Asia/Kathmandu'
const OFFSET = '+05:45'

const dayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const pastDayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, day: 'numeric', month: 'short', year: 'numeric' })
const longDayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const shortDayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, day: 'numeric', month: 'short' })
const columnDayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short' })
const timeFormat = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, hour: 'numeric', minute: '2-digit' })
// en-CA writes dates as 2026-12-15, which is what date inputs use.
const inputDayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })

/** "Tue, 15 Dec 2026" */
export const formatDay = (value) => dayFormat.format(new Date(value))

/** "15 Dec 2026", for days long gone, where the weekday says nothing. */
export const formatPastDay = (value) => pastDayFormat.format(new Date(value))

/** "15 Dec 2026, 9:30 AM" */
export const formatPastMoment = (value) => `${formatPastDay(value)}, ${formatTime(value)}`

/** "Tuesday 15 December 2026" */
export const formatLongDay = (value) => longDayFormat.format(new Date(value)).replace(',', '')

/** "9:30 AM" */
export const formatTime = (value) => timeFormat.format(new Date(value))

/** The hospital's day for a date input: "2026-12-15". */
export const hospitalDay = (value = new Date()) => inputDayFormat.format(new Date(value))

/** The last `count` days up to and including "2026-12-15", oldest first. */
export const lastDays = (day, count) =>
  Array.from({ length: count }, (_, i) => new Date(Date.parse(day) - (count - 1 - i) * 24 * 60 * 60 * 1000).toISOString().slice(0, 10))

/** "1 Nov to 30 Nov 2026", from two days. */
export const formatShortDay = (value) => shortDayFormat.format(new Date(value))
export const formatPeriod = (from, to) => `${shortDayFormat.format(new Date(from))}${from.slice(0, 4) === to.slice(0, 4) ? '' : ` ${from.slice(0, 4)}`} to ${shortDayFormat.format(new Date(to))} ${to.slice(0, 4)}`

/** "Mon 15 Dec", for the head of a column. */
export const formatColumnDay = (day) => columnDayFormat.format(new Date(day)).replace(',', '')

/** "2026-12-15" moved by `count` days. */
export const moveDay = (day, count) => new Date(Date.parse(day) + count * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

/** The month of "2026-12-15", or `back` months earlier, as its first and last day. */
export function monthOf(day, back = 0) {
  const [year, month] = day.split('-').map(Number)
  const iso = (date) => date.toISOString().slice(0, 10)
  return { from: iso(new Date(Date.UTC(year, month - 1 - back, 1))), to: iso(new Date(Date.UTC(year, month - back, 0))) }
}

const monthFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', month: 'long', year: 'numeric' })

/** "December 2026" for "2026-12". */
export const formatMonth = (month) => monthFormat.format(new Date(`${month}-01`))

/** Whether this moment has come. */
export const hasPassed = (value) => new Date(value) <= new Date()

/** A datetime-local input's value, meant as hospital time, as the moment it is. */
export const toMoment = (localValue) => new Date(`${localValue}:00${OFFSET}`).toISOString()

/** "09:30" -> "9:30 AM" */
export const formatClock = (time) => formatTime(toMoment(`2026-01-01T${time}`))

/** Whole months from one day to a later one. */
const monthsBetween = (from, to) => (Number(to.slice(0, 4)) - Number(from.slice(0, 4))) * 12 + Number(to.slice(5, 7)) - Number(from.slice(5, 7)) - (to.slice(8) < from.slice(8) ? 1 : 0)

/** Age in whole years from "1990-04-13", or null. */
export const ageFrom = (dateOfBirth) => (dateOfBirth ? Math.floor(monthsBetween(dateOfBirth, hospitalDay()) / 12) : null)

const count = (number, unit) => `${number} ${unit}${number === 1 ? '' : 's'}`

/** "34 years"; a small child's age in months and a newborn's in days. Somebody who died stays as old as they were. Null without a birthday. */
export function describeAge({ dateOfBirth, diedAt }) {
  if (!dateOfBirth) return null
  const day = hospitalDay(diedAt ?? undefined)
  const months = monthsBetween(dateOfBirth, day)
  if (months < 2) return count(Math.round((Date.parse(day) - Date.parse(dateOfBirth)) / (24 * 60 * 60 * 1000)), 'day')
  return months < 24 ? count(months, 'month') : count(Math.floor(months / 12), 'year')
}

const inputTimeFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', hour12: false })

/** A moment as a datetime-local input shows it, on the hospital's clock: "2026-12-15T09:30". */
export const toLocalInput = (value = new Date()) => `${hospitalDay(value)}T${inputTimeFormat.format(new Date(value))}`

/** "9:30 AM" for today, "15 Dec, 9:30 AM" for another day this year, and the whole date before that. */
export const formatMoment = (value) => {
  const day = hospitalDay(value)
  const today = hospitalDay()
  if (day === today) return formatTime(value)
  return `${day.slice(0, 4) === today.slice(0, 4) ? shortDayFormat.format(new Date(value)) : formatDay(value)}, ${formatTime(value)}`
}
