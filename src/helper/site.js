import { toPlainDigits } from '../utils/format.js'
import { formatClock, toLocalInput } from '../utils/hospitalTime.js'

const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** Days in a row as "Sun – Thu", the others one by one: "Mon, Wed". */
function nameDays(weekdays) {
  const days = weekdays.toSorted((a, b) => a - b)
  if (days.length === 7) return 'Every day'
  const runs = []
  for (const day of days) {
    const run = runs.at(-1)
    if (run?.at(-1) === day - 1) run.push(day)
    else runs.push([day])
  }
  return runs.map((run) => (run.length > 2 ? `${SHORT_DAYS[run[0]]} – ${SHORT_DAYS[run.at(-1)]}` : run.map((day) => SHORT_DAYS[day]).join(', '))).join(', ')
}

/** A doctor's week, `[{ weekday, start, end }]`, as `{ days: "Sun – Thu", times: ["9:00 AM – 1:00 PM"] }`, with the days that are alike together. */
export function describeWeek(hours) {
  const alike = new Map()
  for (const weekday of new Set(hours.map((row) => row.weekday))) {
    const times = hours.filter((row) => row.weekday === weekday).map(({ start, end }) => `${formatClock(start)} – ${formatClock(end)}`)
    const key = times.join()
    alike.set(key, { times, weekdays: [...(alike.get(key)?.weekdays ?? []), weekday] })
  }
  return [...alike.values()].map(({ times, weekdays }) => ({ days: nameDays(weekdays), times }))
}

/** "09:30" as minutes after midnight. */
export const toMinutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))

/** How far the day is on the hospital's clock, in minutes. */
export const minuteOfDay = () => toMinutes(toLocalInput().slice(11)) % (24 * 60)

const STATES = ['NOW', 'LATER', 'DONE']

/** Today's turns, `[{ name, department, start, end }]`, one row for each doctor: who is here now first, and who has finished last. */
export function todayRows(turns, minute) {
  const rows = new Map()
  for (const { name, department, start, end } of turns) {
    const key = `${name}|${department}`
    const row = rows.get(key) ?? { key, name, department, turns: [] }
    row.turns.push({ start, end, from: toMinutes(start), until: toMinutes(end) })
    rows.set(key, row)
  }
  const stateOf = (row) => {
    if (row.turns.some(({ from, until }) => from <= minute && minute < until)) return 'NOW'
    return row.turns.some(({ from }) => from > minute) ? 'LATER' : 'DONE'
  }
  return [...rows.values()].map((row) => ({ ...row, state: stateOf(row) })).sort((a, b) => STATES.indexOf(a.state) - STATES.indexOf(b.state))
}

/** Whole hours that hold all these turns, with a mark every hour, or every two or three on a long day. In minutes. */
export function dayScale(turns) {
  const from = Math.floor(Math.min(...turns.map((turn) => toMinutes(turn.start))) / 60)
  const until = Math.ceil(Math.max(...turns.map((turn) => toMinutes(turn.end))) / 60)
  const step = Math.ceil((until - from) / 7)
  const marks = Array.from({ length: Math.ceil((until - from) / step) }, (_, i) => (from + i * step) * 60)
  return { from: from * 60, until: until * 60, marks }
}

/** "14:00" or 840 minutes as "2 PM". */
export const nameHour = (minute) => `${Math.floor(minute / 60) % 12 || 12} ${minute % (24 * 60) < 12 * 60 ? 'AM' : 'PM'}`

/** "Here now, until 1:00 PM", "From 2:00 PM to 5:00 PM", "Finished for today": a row of todayRows in words. */
export function standing({ state, turns }, minute) {
  if (state === 'DONE') return 'Finished for today'
  const turn = turns.find(({ until }) => until > minute)
  return state === 'NOW' ? `Here now, until ${formatClock(turn.end)}` : `From ${formatClock(turn.start)} to ${formatClock(turn.end)}`
}

/** "Dr Anita Sharma" as "AS". */
export const initialsOf = (name) => {
  const words = name.replace(/^dr\.?\s+/i, '').split(/\s+/).filter(Boolean)
  return [words[0], words.length > 1 ? words.at(-1) : ''].map((word) => word.slice(0, 1)).join('').toUpperCase()
}

// The number a button calls, out of whatever a hospital wrote: "071-540000 (24 hours), 540001"

// Numbers to which nothing more can belong: 102 or 1115; one without an area code; and a mobile,
// one with its area code, a toll-free one, one with the country code, one abroad.
const SHORT = /^1[01]\d\d?$/
const LOCAL = /^[2-8]\d{5,6}$/
const WHOLE = /^(9[678]\d{8}|0[1-9]\d{7}|1[2-9]\d{8,9}|(\+|00)?977(9\d{9}|0?[1-8]\d{7})|(\+|00)(?!977)\d{10,})$/
/** Whether a number goes on after this gap: "071-54 00 00", "+977 (71) 540000", "071.540000", and "071/540000" after an area code. */
const goesOn = (gap, digits) => /^([\s\p{Pd}−()]+|\.)$/u.test(gap) || (gap === '/' && /^0\d{1,3}$/.test(digits))

/** The first whole number, or else the first that could be one: its digits, and where it stands. */
function findNumber(phone) {
  const text = toPlainDigits(phone) // as long as before
  const groups = [...text.matchAll(/\+?\d+/g)].map(({ 0: digits, index }) => ({ digits, start: index, end: index + digits.length }))
  let likely = null
  for (const [at, { digits: first, start, end: firstEnd }] of groups.entries()) {
    if (SHORT.test(first)) return { digits: first, start, end: firstEnd }
    const isInside = at > 0 && goesOn(text.slice(groups[at - 1].end, start), '') // the rest of something longer is no local number
    const isWhole = (number) => WHOLE.test(number) || (!isInside && LOCAL.test(number))
    let [digits, end] = [first, firstEnd]
    for (const next of groups.slice(at + 1)) {
      if (isWhole(digits) || next.digits.startsWith('+') || !goesOn(text.slice(end, next.start), digits)) break
      digits += next.digits
      end = next.end
    }
    if (isWhole(digits)) return { digits, start, end }
    if (digits.length >= 3) likely ??= { digits, start, end }
  }
  return likely
}

/** The number a button calls, as the hospital wrote it, or everything it wrote if there is none. */
export function firstNumber(phone) {
  const found = findNumber(phone)
  if (!found) return phone
  const { start, end } = found
  const shown = phone.slice(start, end)
  const [opens, closes] = [shown.includes('('), shown.includes(')')]
  return `${closes && !opens && phone[start - 1] === '(' ? '(' : ''}${shown}${opens && !closes && phone[end] === ')' ? ')' : ''}`
}

/** A link that calls it. After the country code the 0 of the area code is left out: "+977 (0)71". */
export function telLink(phone) {
  const { digits = '' } = findNumber(phone) ?? {}
  return `tel:${digits.replace(/^(\+|00)?9770?(9\d{9}|[1-8]\d{7})$/, (all, prefix = '+', rest) => `${prefix}977${rest}`)}`
}

export const mapLink = (name, address) => `https://www.google.com/maps/search/?${new URLSearchParams({ api: 1, query: `${name}, ${address}` })}`

// What the front page has, and the menus that follow from it

const MOST_PAGES_ON_TOP = 3
const MOST_BESIDE_STEPS = 3
const LONGEST_STEPS = 24 // letters

/** The first steps among a page's sections, "How a visit works": the menu leads to them. */
export const stepsIn = (sections) => sections.find(({ type, title, items }) => type === 'STEPS' && title && items.length > 0)

/** The parts of the front page that have something in them, as links. */
export function partsOf({ doctors, departments, about, sections, faqs, testimonials, address, openingHours, phone, emergencyPhone, email, takesMessages }) {
  const part = (id, label, isThere) => isThere && { id, label, href: `/#${id}` }
  const steps = stepsIn(sections)
  return [
    part('doctors', doctors.length > 0 ? 'Doctors' : 'Departments', doctors.length + departments.length > 0),
    part('about', 'About us', about),
    part('steps', steps?.title, steps),
    part('testimonials', 'What patients say', testimonials.length > 0),
    part('questions', 'Questions', faqs.length > 0),
    part('contact', 'Contact', address || openingHours || phone || emergencyPhone || email || takesMessages),
  ].filter(Boolean)
}

/** The menu at the top and at the foot: the hospital's own, or one made of what the page has. */
export function menusOf(page) {
  const parts = partsOf(page)
  const pages = page.pages.map(({ slug, title }) => ({ label: title, href: `/page/${slug}`, isSmall: slug === 'privacy' }))
  const news = page.news.length > 0 ? [{ label: 'News', href: '/news' }] : []
  const arrange = (inner, skip = []) => {
    const before = parts.filter(({ id }) => id !== 'contact' && !skip.includes(id))
    const links = [...before, ...inner, ...news, ...parts.filter(({ id }) => id === 'contact')]
    // A page of their own "About us" replaces ours. Two pages of theirs with the same title both stay.
    return links.filter(({ label, id }, index) => !id || links.findLastIndex((other) => other.label === label) === index)
  }
  const onTop = pages.filter((link) => !link.isSmall).slice(0, MOST_PAGES_ON_TOP)
  const less = ['testimonials', ...(onTop.length > 1 ? ['questions'] : [])]
  const top = arrange(onTop, [...less, 'steps'])
  // The steps have a title of the hospital's own. It stands at the top only while it is short and there is room.
  const hasRoom = onTop.length === 0 && top.length <= MOST_BESIDE_STEPS && stepsIn(page.sections)?.title.length <= LONGEST_STEPS
  // In a menu of the hospital's own, a link to a part with nothing in it would lead nowhere.
  const isThere = ({ href }) => !href.startsWith('/#') || parts.some((part) => part.href === href)
  return {
    header: page.menus.header?.filter(isThere) ?? (hasRoom ? arrange(onTop, less) : top),
    footer: page.menus.footer?.filter(isThere) ?? arrange(pages),
  }
}
