import { BS_MONTHS, BS_MONTHS_NE, MAX_BS_YEAR, MIN_BS_YEAR, adToBsSafe, bsMonthDays, bsToAd } from '../utils/nepaliDate.js'
import { toPlainDigits } from '../utils/format.js'
import { formatPastDay } from '../utils/hospitalTime.js'

/** Whether a field's value is a day the Nepali calendar has no date for: before 2000 BS or after 2090. */
export const isOutside = (value) => Boolean(value) && !adToBsSafe(value.slice(0, 10))

/** A field's value, "2026-12-23" or "2026-12-23T09:30", as it is typed in Nepali: `{ year: '2083', month: '9', day: '8', time: '09:30' }`. */
export function toParts(value) {
  const { year = '', month = '', day = '' } = adToBsSafe((value ?? '').slice(0, 10)) ?? {}
  return { year: String(year), month: String(month), day: String(day), time: year ? value.slice(11) : '' }
}

/**
 * What stands in the parts as a field's value, '' until it is a whole date that fits, and why
 * it is none: `isHalf` while something is still missing, or a `problem`. `day` is the English
 * day as soon as there is one, also when it doesn't fit.
 */
export function fromParts({ year, month, day, time }, { hasTime, min, max }) {
  const parts = [year, month, day, ...(hasTime ? [time] : [])]
  if (parts.every((part) => !part)) return { value: '' }
  if (year.length === 4 && (Number(year) < MIN_BS_YEAR || Number(year) > MAX_BS_YEAR)) {
    return { value: '', isNoYear: true, problem: `Enter a Nepali year from ${MIN_BS_YEAR} to ${MAX_BS_YEAR}` }
  }
  if (year.length < 4 || !month || !Number(day)) return { value: '', isHalf: true, problem: hasTime ? 'Enter the year, month, day and time' : 'Enter the year, month and day' }

  const length = bsMonthDays(Number(year), Number(month))
  if (Number(day) > length) return { value: '', problem: `${BS_MONTHS[month - 1]} ${year} has only ${length} days` }

  const date = bsToAd(Number(year), Number(month), Number(day))
  if (hasTime && !time) return { value: '', day: date, isHalf: true, problem: 'Enter the time too' }
  const value = hasTime ? `${date}T${time}` : date
  if (min && value.slice(0, min.length) < min) return { value: '', day: date, problem: `Not before ${formatPastDay(min, 'BS')}` }
  if (max && value.slice(0, max.length) > max) return { value: '', day: date, problem: `Not after ${formatPastDay(max, 'BS')}` }
  return { value, day: date }
}

const monthNumber = (word) => {
  const isSame = (name) => name.toLowerCase() === word.toLowerCase()
  return String(Math.max(BS_MONTHS.findIndex(isSame), BS_MONTHS_NE.findIndex(isSame)) + 1 || '')
}

/** A Nepali date copied from somewhere, as parts: "2083-09-08", "२०८३/९/८", or "8 Poush 2083" as the app writes it. Null for anything else. */
export function readNepaliDate(text) {
  const plain = toPlainDigits(text).trim()
  const [, year, month, day] = /^(\d{4})\D(0?[1-9]|1[0-2])\D(\d{1,2})$/.exec(plain) ?? []
  if (year) return { year, month: String(Number(month)), day: String(Number(day)) }
  const [, ownDay, word, ownYear] = /^(?:\p{L}+,? )?(\d{1,2}) ([\p{L}\p{M}]+) (\d{4})(?: BS)?$/u.exec(plain) ?? []
  return word && monthNumber(word) ? { year: ownYear, month: monthNumber(word), day: String(Number(ownDay)) } : null
}
