import { APP_NAV } from '../constants/navigation.js'

/** The sidebar sections this user can see: by role, permission, and whether their hospital is verified. */
export function getAppNavigation({ user, hospital, can }) {
  if (!user) return []
  const isActiveHospital = hospital?.status === 'ACTIVE'
  const allowed = (entry) =>
    (!entry.requireActiveHospital || isActiveHospital) &&
    (!entry.permission || can(entry.permission)) &&
    (!entry.permissionOnceActive || !isActiveHospital || can(entry.permissionOnceActive))

  return APP_NAV.filter((section) => section.roles.includes(user.role) && allowed(section))
    .map((section) => ({ ...section, items: section.items.filter(allowed) }))
    .filter((section) => section.items.length > 0)
}

/** "Asha Rai" -> "AR". Used for avatars and the hospital tile. */
export function initialsOf(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean)
  return words.length === 0 ? '?' : (words[0][0] + (words.length > 1 ? words.at(-1)[0] : '')).toUpperCase()
}
