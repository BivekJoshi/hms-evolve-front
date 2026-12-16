import { Link as RouterLink, Navigate, Outlet, ScrollRestoration } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ConnectionError from '../components/common/ConnectionError.jsx'
import NoHospital from '../components/common/NoHospital.jsx'
import PageLoader from '../components/common/PageLoader.jsx'
import HospitalMark from '../components/site/HospitalMark.jsx'
import SiteShell from '../components/site/SiteShell.jsx'
import { PUBLIC_SITE } from '../api/website.js'
import { SINGLE_HOSPITAL } from '../config/env.js'
import { ROUTES } from '../constants/routes.js'
import { useHospitalTheme } from '../hooks/useHospitalTheme.js'
import { useSite } from '../hooks/useWebsite.js'

/** Not published yet: whose address this is, and the way in for the people who work there. */
function ClosedSite({ name, logo }) {
  return (
    <Box component="main" sx={{ minHeight: '100vh', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 4, p: 3 }}>
      <title>{name}</title>
      <Box component="h1" sx={{ m: 0 }}><HospitalMark name={name} logo={logo} /></Box>
      <Button component={RouterLink} to={ROUTES.LOGIN} variant="contained" size="large">Staff sign in</Button>
    </Box>
  )
}

/** The web page at a hospital's own address: what all its pages share. Which one it is stands in the Outlet. */
function HospitalSitePage() {
  const { site, isUnknown, error, retry } = useSite()
  const { isDark } = useHospitalTheme()

  // On a hospital's own server nobody but the staff looks here until there is a page.
  if (SINGLE_HOSPITAL && (isUnknown || (site && !site.page))) return <Navigate to={ROUTES.LOGIN} replace />
  if (isUnknown) return <NoHospital />
  if (!site) return error ? <ConnectionError message={error.message} onRetry={retry} /> : <PageLoader fullScreen />
  if (!site.page) return <ClosedSite name={site.name} logo={site.logoAt && PUBLIC_SITE.logoUrl(site.logoAt)} />

  return (
    <SiteShell site={site} source={PUBLIC_SITE} look={site.look} isDark={isDark}>
      <Outlet />
      <ScrollRestoration />
    </SiteShell>
  )
}

export default HospitalSitePage
