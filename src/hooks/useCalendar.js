import { useSyncExternalStore } from 'react'
import { getCalendar, watchCalendar } from '../helper/calendar.js'

/**
 * 'AD' for English dates or 'BS' for Nepali ones, as this person chose in the menu under their name.
 *
 * The React Compiler keeps what a function gave for the same arguments, and can't see that
 * formatDay(value) also depends on this choice. So either pass it on, formatDay(value, calendar),
 * or give the part of the page that shows dates this as its `key`, as AppLayout does for every page.
 */
export const useCalendar = () => useSyncExternalStore(watchCalendar, getCalendar)
