import CardMembershipOutlined from '@mui/icons-material/CardMembershipOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import SpaceDashboardOutlined from '@mui/icons-material/SpaceDashboardOutlined'
import VerifiedUserOutlined from '@mui/icons-material/VerifiedUserOutlined'
import { MODULES } from './landing.js'
import { HOSPITAL_ROLES, PLATFORM_ROLES } from './roles.js'
import { ROUTES } from './routes.js'

// Section links point at the landing page, so they work from any route.
export const NAV_LINKS = [
  { label: 'Modules', to: '/#modules' },
  { label: 'How it works', to: '/#journey' },
  { label: 'Contact', to: '/#book-demo' },
]

export const FOOTER_LINKS = [
  { label: 'Modules', to: '/#modules' },
  { label: 'How it works', to: '/#journey' },
  { label: 'Book a demo', to: '/#book-demo' },
]

/**
 * The signed-in app's sidebar. `roles` and `requireActiveHospital` mirror the
 * guards on each route in router/index.jsx, so nobody is shown a link that
 * would only bounce them elsewhere. Items with `soon` have no page yet; a
 * section's `note` is shown beside its label.
 */
export const APP_NAV = [
  {
    label: 'Platform',
    roles: PLATFORM_ROLES,
    items: [
      { label: 'Verifications', to: ROUTES.ADMIN_KYB, icon: FactCheckOutlined },
      { label: 'Plans', to: ROUTES.ADMIN_PLANS, icon: CardMembershipOutlined },
    ],
  },
  {
    label: 'Hospital',
    roles: HOSPITAL_ROLES,
    items: [
      { label: 'Dashboard', to: ROUTES.DASHBOARD, icon: SpaceDashboardOutlined, requireActiveHospital: true },
      { label: 'Verification', to: ROUTES.KYB, icon: VerifiedUserOutlined },
    ],
  },
  {
    label: 'Modules',
    note: 'Coming soon',
    roles: HOSPITAL_ROLES,
    requireActiveHospital: true,
    items: MODULES.map(({ title, icon }) => ({ label: title, icon, soon: true })),
  },
]
