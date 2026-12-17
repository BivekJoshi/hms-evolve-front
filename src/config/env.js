// A hospital's own server: our landing page is left out, and there are no links to register another hospital.
export const SINGLE_HOSPITAL = import.meta.env.VITE_SINGLE_HOSPITAL === 'true'

// The site's own name, when every hospital has an address in front of it: "hms.example.com"
// for star.hms.example.com. Empty: they all share one address.
const SITE_DOMAIN = import.meta.env.VITE_SITE_DOMAIN ?? (import.meta.env.DEV ? 'localhost' : '')

const { hostname, port, protocol } = window.location

/** Whether hospitals have addresses of their own here. Not while the page is open by a number, such as 127.0.0.1. */
export const USES_ADDRESSES = !SINGLE_HOSPITAL && SITE_DOMAIN !== '' && `.${hostname}`.endsWith(`.${SITE_DOMAIN}`)

/** Whose address this is: "star" at star.hms.example.com, null at the site's own. */
export const HOSPITAL_SLUG = (USES_ADDRESSES && hostname.slice(0, -SITE_DOMAIN.length - 1).replace(/^www$/, '')) || null

/** The hospital's name in public requests. "own": the only one, on a server of its own. */
export const SITE_SLUG = SINGLE_HOSPITAL ? 'own' : HOSPITAL_SLUG

/** Whether anyone can open a hospital's web page here: at its own address, or on its own server. */
export const HAS_ADDRESS = USES_ADDRESSES || SINGLE_HOSPITAL

/** A hospital's address, or the site's own for no slug. */
export const addressOf = (slug) => `${protocol}//${slug ? `${slug}.` : ''}${SITE_DOMAIN}${port && `:${port}`}`

// Backend API base URL. Set VITE_API_URL in .env (see .env.example). A hospital's address
// asks there, so that its sign-in stays with it: vite.config.js and the web server pass it on.
export const API_BASE_URL = HOSPITAL_SLUG ? '/api' : (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '')
