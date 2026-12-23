import { getCalendar } from '../helper/calendar.js'
import { BS_MONTHS, adToBsSafe, bsMonthDays, bsToAd } from './nepaliDate.js'

/**
 * Appointment days and times, always on the hospital's clock (Nepal), even if
 * this computer is set to another time zone. Mirrors utils/localTime.js in the backend.
 *
 * What is for reading comes in the calendar this person chose, English or Nepali; a last
 * argument 'AD' or 'BS' settles it instead: 'AD' on pages for everybody, such as the
 * hospital's own web page. What fields hold and the API gets is always English:
 * hospitalDay, toLocalInput, toMoment, monthOf.
 */
const TIME_ZONE = 'Asia/Kathmandu'
const OFFSET = '+05:45'

const dayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const pastDayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, day: 'numeric', month: 'short', year: 'numeric' })
const longDayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const shortDayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, day: 'numeric', month: 'short' })
const columnDayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short' })
const weekdayFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, weekday: 'short' })
const timeFormat = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, hour: 'numeric', minute: '2-digit' })
// en-CA writes dates as 2026-12-15, which is what date inputs use.
const inputDayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })

/** The Nepali date, if that is the calendar and the day is in its table. Without one the English date is shown. */
const nepaliDate = (value, calendar) => (calendar === 'BS' ? adToBsSafe(hospitalDay(value)) : null)

/** A day in the style of `format`. A Nepali date has the same style, with another day, month and year in it. */
function write(format, value, calendar = getCalendar()) {
  const date = new Date(value)
  const nepali = nepaliDate(value, calendar)
  if (!nepali) return format.format(date)
  const own = { day: nepali.day, month: BS_MONTHS[nepali.month - 1], year: nepali.year }
  return format.formatToParts(date).map((part) => own[part.type] ?? part.value).join('')
}

/** "Tue, 15 Dec 2026" or "Tue, 30 Mangsir 2083" */
export const formatDay = (value, calendar) => write(dayFormat, value, calendar)

/** "15 Dec 2026", for days long gone, where the weekday says nothing. */
export const formatPastDay = (value, calendar) => write(pastDayFormat, value, calendar)

/** "15 Dec 2026, 9:30 AM" */
export const formatPastMoment = (value, calendar) => `${formatPastDay(value, calendar)}, ${formatTime(value)}`

/** "Tuesday 15 December 2026" */
export const formatLongDay = (value, calendar) => write(longDayFormat, value, calendar).replace(',', '')

/** "9:30 AM" */
export const formatTime = (value) => timeFormat.format(new Date(value))

/** The hospital's day for a date input: "2026-12-15". */
export const hospitalDay = (value = new Date()) => inputDayFormat.format(new Date(value))

/** The last `count` days up to and including "2026-12-15", oldest first. */
export const lastDays = (day, count) =>
  Array.from({ length: count }, (_, i) => new Date(Date.parse(day) - (count - 1 - i) * 24 * 60 * 60 * 1000).toISOString().slice(0, 10))

/** "15 Dec" */
export const formatShortDay = (value, calendar) => write(shortDayFormat, value, calendar)

/** The year of a day: 2026, or 2083 in the Nepali calendar. */
const yearOf = (value, calendar) => nepaliDate(value, calendar)?.year ?? Number(hospitalDay(value).slice(0, 4))

/** "1 Nov to 30 Nov 2026", from two days. Both in one calendar: English if the Nepali one doesn't reach both. */
export function formatPeriod(from, to, calendar = getCalendar()) {
  const shared = nepaliDate(from, calendar) && nepaliDate(to, calendar) ? 'BS' : 'AD'
  const [first, last] = [yearOf(from, shared), yearOf(to, shared)]
  return `${formatShortDay(from, shared)}${first === last ? '' : ` ${first}`} to ${formatShortDay(to, shared)} ${last}`
}

/** "Mon 15 Dec", for the head of a column. */
export const formatColumnDay = (day, calendar) => write(columnDayFormat, day, calendar).replace(',', '')

/** "Mon" */
export const formatWeekday = (day) => weekdayFormat.format(new Date(day))

/** The 15 of "2026-12-15", or the 30 of 30 Mangsir. */
export const dayInMonth = (day, calendar = getCalendar()) => nepaliDate(day, calendar)?.day ?? Number(hospitalDay(day).slice(8))

// Paper goes to people who use either calendar: it has both dates, whatever the screen shows.
// With spaces that don't break, the Nepali one moves to the next line of a narrow slip as a whole.
const inNepali = (value) => (nepaliDate(value, 'BS') ? ` (${formatPastDay(value, 'BS').replaceAll(' ', '\u00A0')}\u00A0BS)` : '')

/** "15 Dec 2026 (30 Mangsir 2083 BS)" */
export const formatPaperDay = (value) => formatPastDay(value, 'AD') + inNepali(value)

/** "Tue, 15 Dec 2026 (30 Mangsir 2083 BS)", for a day somebody has to come. */
export const formatPaperWeekday = (value) => formatDay(value, 'AD') + inNepali(value)

/** "15 Dec 2026, 9:30 AM (30 Mangsir 2083 BS)" */
export const formatPaperMoment = (value) => formatPastMoment(value, 'AD') + inNepali(value)

/** "Tue 15 Dec (30 Mangsir)" */
export const formatPaperColumnDay = (day) => formatColumnDay(day, 'AD') + (nepaliDate(day, 'BS') ? ` (${formatShortDay(day, 'BS')})` : '')

/** "1 Nov to 30 Nov 2026 (15 Kartik to 14 Mangsir 2083 BS)" */
export const formatPaperPeriod = (from, to) =>
  formatPeriod(from, to, 'AD') + (nepaliDate(from, 'BS') && nepaliDate(to, 'BS') ? ` (${formatPeriod(from, to, 'BS')} BS)` : '')

/** "2026-12-15" moved by `count` days. */
export const moveDay = (day, count) => new Date(Date.parse(day) + count * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

/** The English month of "2026-12-15", or `back` months earlier, as its first and last day. */
export function monthOf(day, back = 0) {
  const [year, month] = day.split('-').map(Number)
  const iso = (date) => date.toISOString().slice(0, 10)
  return { from: iso(new Date(Date.UTC(year, month - 1 - back, 1))), to: iso(new Date(Date.UTC(year, month - back, 0))) }
}

/** The same on the calendar this person chose: with Nepali dates, the days of a Nepali month. */
export function ownMonthOf(day, back = 0, calendar = getCalendar()) {
  const nepali = nepaliDate(day, calendar)
  if (!nepali) return monthOf(day, back)
  const months = nepali.year * 12 + nepali.month - 1 - back
  const [year, month] = [Math.floor(months / 12), (months % 12) + 1]
  return { from: bsToAd(year, month, 1), to: bsToAd(year, month, bsMonthDays(year, month)) }
}

const monthFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', month: 'long', year: 'numeric' })

/** "December 2026" for "2026-12". An English month in both calendars: no Nepali month has the same days. */
export const formatMonth = (month) => monthFormat.format(new Date(`${month}-01`))

/** "this month", or "in December" with Nepali dates: what the backend adds up by itself is the English month of `day`. */
export const sayThisMonth = (day, calendar = getCalendar()) => (calendar === 'BS' ? `in ${formatMonth(hospitalDay(day).slice(0, 7)).split(' ')[0]}` : 'this month')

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
export const formatMoment = (value, calendar = getCalendar()) => {
  const day = hospitalDay(value)
  const today = hospitalDay()
  if (day === today) return formatTime(value)
  return `${yearOf(day, calendar) === yearOf(today, calendar) ? formatShortDay(value, calendar) : formatDay(value, calendar)}, ${formatTime(value)}`
}
