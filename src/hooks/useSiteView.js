import { useContext } from 'react'
import { Link as RouterLink } from 'react-router'
import { ROUTES } from '../constants/routes.js'
import { SiteContext } from '../context/siteContext.js'
import { useAuth } from './useAuth.js'

/** The web page this is part of: what the hospital put on it, and how it looks. */
export const useSiteView = () => useContext(SiteContext)

/**
 * What a Link or a Button needs to lead to an address as the server gives it: one of this
 * page's own ("/page/about", "/#contact"), or one elsewhere, a phone number or an email.
 */
export function useLinkTo() {
  const { path } = useSiteView().source
  return (href) => {
    if (href.startsWith('/')) return { component: RouterLink, to: path && href.startsWith('/#') ? `${path}${href.slice(1)}` : `${path}${href}` }
    return href.startsWith('http') ? { href, target: '_blank', rel: 'noopener' } : { href }
  }
}

/** The way in for the people who work here: its words, and what makes it a link. In a preview it leads nowhere, or it would open the whole app inside it. */
export function useStaffDoor() {
  const { isPreview } = useSiteView()
  const { isAuthenticated } = useAuth()
  if (isPreview) return { words: 'Staff sign in', link: {} }
  return { words: isAuthenticated ? 'Go to your work' : 'Staff sign in', link: { component: RouterLink, to: ROUTES.LOGIN } }
}
