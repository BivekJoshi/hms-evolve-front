import { GENDER_LABELS } from '../constants/booking.js'
import { INSURED, NO_FILTERS, SEEN_PERIODS, STANDINGS } from '../constants/patientFilters.js'
import { formatPastDay, formatPeriod, hospitalDay, moveDay } from '../utils/hospitalTime.js'

/** Only what is set, without spaces around it: for the page's address, and for the request. */
const withoutBlanks = (values) => Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value.trim()]).filter(([, value]) => value !== ''))

export const readFilters = (searchParams) => Object.fromEntries(Object.entries(NO_FILTERS).map(([name, blank]) => [name, searchParams.get(name) ?? blank]))

/** The filters and page as the address has them. */
export const toAddress = (filters, page) => new URLSearchParams(withoutBlanks({ ...filters, page: page > 1 ? String(page) : '' })).toString()

function seenDays({ seen, seenFrom, seenTo }) {
  const { within, before } = SEEN_PERIODS[seen] ?? {}
  if (within) return { seenFrom: moveDay(hospitalDay(), 1 - within) }
  if (before) return { seenTo: moveDay(hospitalDay(), -before - 1) }
  if (seen === 'NEVER') return { seen }
  return seen === 'DATES' ? { seenFrom, seenTo } : {}
}

/** What the backend is asked for. */
export function toParams({ seen, seenFrom, seenTo, department, doctor, ...rest }) {
  return withoutBlanks({ ...rest, departmentId: department, doctorId: doctor, ...seenDays({ seen, seenFrom, seenTo }) })
}

const sayPeriod = (from, to) => {
  if (from && to) return formatPeriod(from, to)
  return from ? `since ${formatPastDay(from)}` : `until ${formatPastDay(to)}`
}

const sayAge = (from, to) => {
  if (from && to) return from === to ? `Age ${from}` : `Age ${from} to ${to}`
  return from ? `Age ${from} or over` : `Age up to ${to}`
}

const nameOf = (list, id) => list?.find((one) => String(one.id) === id)?.name

/**
 * The filters in use, in words: `{ label, names }`, where `names` are those to blank
 * to take it off. The search is left out, as its box always shows.
 */
export function describeFilters(filters, choices, problemLabel) {
  const { problem, seen, seenFrom, seenTo, department, doctor, gender, ageFrom, ageTo, address, standing, insurance, registeredFrom, registeredTo } = filters
  const hasSeenDates = seen === 'DATES' && (seenFrom || seenTo)
  const seenLabel = hasSeenDates ? `Last seen ${sayPeriod(seenFrom, seenTo)}` : seen !== 'DATES' && SEEN_PERIODS[seen] && `Last seen: ${SEEN_PERIODS[seen].label.toLowerCase()}`
  return [
    { label: problem && `${problemLabel}: ${problem}`, names: ['problem'] },
    { label: seenLabel, names: ['seen', 'seenFrom', 'seenTo'] },
    { label: department && (nameOf(choices?.departments, department) ?? 'One department'), names: ['department'] },
    { label: doctor && (nameOf(choices?.doctors, doctor) ?? 'One doctor'), names: ['doctor'] },
    { label: GENDER_LABELS[gender], names: ['gender'] },
    { label: (ageFrom || ageTo) && sayAge(ageFrom, ageTo), names: ['ageFrom', 'ageTo'] },
    { label: address && `Address: ${address}`, names: ['address'] },
    { label: STANDINGS[standing], names: ['standing'] },
    { label: insurance && (INSURED[insurance] ?? nameOf(choices?.insurers, insurance) ?? 'One insurer'), names: ['insurance'] },
    { label: (registeredFrom || registeredTo) && `Registered ${sayPeriod(registeredFrom, registeredTo)}`, names: ['registeredFrom', 'registeredTo'] },
  ].filter(({ label }) => label)
}
