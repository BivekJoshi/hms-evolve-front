import { ACCOUNT_PAGE, APP_ACTIONS, APP_NAV, NAV_GROUPS } from '../constants/navigation.js'

/** Whether an entry is for this person: by permission, and whether their hospital is verified. */
const allowedFor = ({ hospital, can }) => {
  const isActiveHospital = hospital?.status === 'ACTIVE'
  return (entry) =>
    (!entry.requireActiveHospital || isActiveHospital) &&
    (!entry.permission || can(entry.permission)) &&
    (!entry.unless || !can(entry.unless)) &&
    (!entry.permissionOnceActive || !isActiveHospital || can(entry.permissionOnceActive))
}

/** The sidebar sections this user can see: by role, permission, and whether their hospital is verified. */
export function getAppNavigation({ user, hospital, can }) {
  if (!user) return []
  const allowed = allowedFor({ hospital, can })

  return APP_NAV.filter((section) => section.roles.includes(user.role) && allowed(section))
    .map((section) => ({ ...section, items: section.items.filter(allowed) }))
    .filter((section) => section.items.length > 0)
}

/** The sidebar's main heads, each with the `sections` this user can see under it. */
export function getNavGroups({ user, hospital, can }) {
  const sections = getAppNavigation({ user, hospital, can })
  return NAV_GROUPS.map((group) => ({ ...group, sections: sections.filter((section) => section.group === group.key) })).filter(
    (group) => group.sections.length > 0,
  )
}

/** The key of the head that the page at this address is under, if any. The longest address wins: /lab/tests is Lab tests, not Laboratory. */
export function groupAt(groups, pathname) {
  const matches = groups.flatMap(({ key, sections }) =>
    sections.flatMap(({ items }) => items.filter(({ to }) => pathname === to || pathname.startsWith(`${to}/`)).map(({ to }) => ({ key, to }))),
  )
  return matches.sort((a, b) => b.to.length - a.to.length)[0]?.key
}

/** Everywhere this user can go from the quick search, each with the `section` it stands under. */
export function getPlaces({ user, hospital, can }) {
  return [
    ...APP_ACTIONS.filter(allowedFor({ hospital, can })).map((item) => ({ ...item, section: 'Start' })),
    ...getAppNavigation({ user, hospital, can }).flatMap(({ label, items }) => items.map((item) => ({ ...item, section: label }))),
    { ...ACCOUNT_PAGE, section: 'You' },
  ]
}

const wordsOf = (text) => text.toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean)

/**
 * The places whose name has a word starting with each word typed: "lab te" finds
 * "Lab tests". The closest come first, and those where only the section fits last.
 */
export function findPlaces(places, text) {
  const typed = wordsOf(text)
  if (!typed.length) return []
  const fits = (words) => typed.every((part) => words.some((word) => word.startsWith(part)))
  const distance = ({ label, section }) => {
    const words = wordsOf(label)
    if (fits(words)) return words[0].startsWith(typed[0]) ? 0 : 1
    return fits([...words, ...wordsOf(section)]) ? 2 : Infinity
  }
  return places
    .map((place) => ({ place, far: distance(place) }))
    .filter(({ far }) => far < Infinity)
    .sort((a, b) => a.far - b.far)
    .map(({ place }) => place)
}

/** "Asha Rai" -> "AR". Used for avatars and the hospital tile. */
export function initialsOf(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean)
  return words.length === 0 ? '?' : (words[0][0] + (words.length > 1 ? words.at(-1)[0] : '')).toUpperCase()
}
