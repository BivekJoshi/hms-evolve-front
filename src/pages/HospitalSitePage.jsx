import { Link as RouterLink, Navigate, Outlet, ScrollRestoration } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import ConnectionError from '../components/common/ConnectionError.jsx'
import NoHospital from '../components/common/NoHospital.jsx'
import PageLoader from '../components/common/PageLoader.jsx'
import HospitalMark from '../components/site/HospitalMark.jsx'
import SiteShell from '../components/site/SiteShell.jsx'
import { PUBLIC_SITE } from '../api/website.js'
import { HOSPITAL_SLUG, SINGLE_HOSPITAL } from '../config/env.js'
import { ROUTES } from '../constants/routes.js'
import { useAuth } from '../hooks/useAuth.js'
import { useHospitalTheme } from '../hooks/useHospitalTheme.js'
import { useSite } from '../hooks/useWebsite.js'

/** Why there is no page, for the hospital's admin. Others are only told that there is none. */
const WHY_CLOSED = {
  PENDING_KYB: 'Your web page opens here once your hospital is verified.',
  KYB_SUBMITTED: 'Your web page opens here once your hospital is verified.',
  ACTIVE: 'Your web page is offline, so this is all that visitors see.',
  SUSPENDED: 'Your hospital’s account is suspended, and its web page with it.',
}

/** Nothing to see: whose address this is, and the way in for the people who work there. */
function ClosedSite({ name, logo }) {
  const { isAuthenticated, hospital, can } = useAuth()
  const isAdmin = can('website:manage') && hospital?.slug === HOSPITAL_SLUG
  const isOffline = isAdmin && hospital.status === 'ACTIVE'

  return (
    <Box component="main" sx={{ minHeight: '100vh', display: 'grid', placeContent: 'center', justifyItems: 'center', textAlign: 'center', gap: 4, p: 3 }}>
      <title>{name}</title>
      <meta name="robots" content="noindex" />
      <Box component="h1" sx={{ m: 0 }}><HospitalMark name={name} logo={logo} /></Box>
      <Typography sx={{ maxWidth: 480 }}>{isAdmin ? WHY_CLOSED[hospital.status] : 'Our web page isn’t open at the moment.'}</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1.5 }}>
        {isOffline && <Button component={RouterLink} to={ROUTES.WEBSITE} variant="contained" size="large">Go to your web page</Button>}
        <Button component={RouterLink} to={ROUTES.LOGIN} variant={isOffline ? 'outlined' : 'contained'} size="large">{isAuthenticated ? 'Go to your work' : 'Staff sign in'}</Button>
      </Box>
    </Box>
  )
}

/** The web page at a hospital's own address: what all its pages share. Which one it is stands in the Outlet. */
function HospitalSitePage() {
  const { site, isUnknown, error, retry } = useSite()
  const { isDark } = useHospitalTheme()

  // On a hospital's own server nobody but the staff looks here until the page is online.
  if (SINGLE_HOSPITAL && (isUnknown || (site && !site.page))) return <Navigate to={ROUTES.LOGIN} replace />
  if (isUnknown) return <NoHospital />
  if (!site) return error ? <ConnectionError message={error.message} onRetry={retry} /> : <PageLoader fullScreen />
  if (!site.page) return <ClosedSite name={site.name} logo={site.logoAt && PUBLIC_SITE.logoUrl(site.logoAt)} />

  return (
    <SiteShell site={site} source={PUBLIC_SITE} look={site.look} isDark={isDark}>
      <Outlet />
      {/* The first page after loading has the same key every time, so its place is kept by its address. */}
      <ScrollRestoration getKey={({ key, pathname, hash }) => (key === 'default' ? `${pathname}${hash}` : key)} />
    </SiteShell>
  )
}

export default HospitalSitePage
