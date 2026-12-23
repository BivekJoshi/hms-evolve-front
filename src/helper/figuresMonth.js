import { BS_MONTHS, MAX_BS_YEAR, MIN_BS_YEAR, adToBsSafe, bsToAd } from '../utils/nepaliDate.js'

/** The months of the monthly figures, written "2083-09" in the Nepali calendar (BS) and "2026-12" in the international one (AD). */

const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const MONTH_NAMES = { BS: BS_MONTHS, AD: EN_MONTHS }

export const writeMonth = (year, month) => `${year}-${String(month).padStart(2, '0')}`

/** `{ year, month }`, or null for what is no month. */
export function readMonth(text) {
  const [, year, month] = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(text ?? '') ?? []
  return year ? { year: Number(year), month: Number(month) } : null
}

/** The month a day like "2026-12-23" is in; null where the Nepali calendar has no dates. */
export function monthOfDay(day, calendar) {
  if (calendar === 'AD') return day.slice(0, 7)
  const nepali = adToBsSafe(day)
  return nepali && writeMonth(nepali.year, nepali.month)
}

export function moveMonth(text, count) {
  const { year, month } = readMonth(text)
  const months = year * 12 + month - 1 + count
  return writeMonth(Math.floor(months / 12), (months % 12) + 1)
}

/**
 * The month of the other calendar beside this one. This month stays this month. A Nepali month
 * lies half in one international month and half in the next; the days are chosen so that
 * changing there and back comes back to the same month.
 */
export function inOtherCalendar(text, calendar, today) {
  const other = calendar === 'BS' ? 'AD' : 'BS'
  const now = monthOfDay(today, other)
  if (text === monthOfDay(today, calendar)) return now
  const { year, month } = readMonth(text)
  if (calendar === 'BS' && (year < MIN_BS_YEAR || year > MAX_BS_YEAR)) return now // typed into the address
  const day = calendar === 'BS' ? bsToAd(year, month, 20) : `${text}-10`
  const found = monthOfDay(day, other)
  return found && found < now ? found : now
}
