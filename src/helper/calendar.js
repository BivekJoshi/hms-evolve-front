import { readSaved, save } from './savedChoice.js'

/**
 * The dates this person reads on this computer: 'AD', English ones, or 'BS', Nepali ones
 * (Bikram Sambat). Kept outside of React, because utils/hospitalTime.js writes dates from
 * anywhere. A component that has to change with it asks hooks/useCalendar.js.
 */
const KEY = 'hms.calendar'
const listeners = new Set()
let calendar = readSaved(KEY) === 'BS' ? 'BS' : 'AD'

export const getCalendar = () => calendar

export function chooseCalendar(next) {
  calendar = next
  save(KEY, next)
  for (const tell of listeners) tell()
}

export function watchCalendar(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
