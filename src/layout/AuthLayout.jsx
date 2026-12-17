import { Suspense } from 'react'
import { Link as RouterLink, Outlet, ScrollRestoration } from 'react-router'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Logo from '../components/common/Logo.jsx'
import NoHospital from '../components/common/NoHospital.jsx'
import PageLoader from '../components/common/PageLoader.jsx'
import HospitalMark from '../components/site/HospitalMark.jsx'
import { siteLogoUrl } from '../api/website.js'
import { HOSPITAL_SLUG, SITE_SLUG } from '../config/env.js'
import { ROUTES } from '../constants/routes.js'
import { useSite } from '../hooks/useWebsite.js'
import { fonts, tokens } from '../theme/tokens.js'

// The logo's four beds, grown into a ward: T taken, F free, R ready to go home.
const WARD = ['TTFTTT', 'TFTTRT', 'TTTTTF', 'FTTTTT', 'TTRTFT']
const BED_FILL = { T: 'rgba(255, 255, 255, 0.07)', F: tokens.chart, R: tokens.accent }

function WardWall() {
  return (
    <Box aria-hidden sx={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 'clamp(8px, 1vw, 14px)', width: '100%', maxWidth: 460 }}>
      {WARD.join('').split('').map((bed, i) => (
        <Box key={i} sx={{ aspectRatio: '1', borderRadius: '18%', bgcolor: BED_FILL[bed] }} />
      ))}
    </Box>
  )
}

/** Whose sign-in this is, leading to the front page: the hospital's at its own address, else ours. */
function Brand({ inverted = false, sx }) {
  const { site, error } = useSite()
  const isOurs = !SITE_SLUG || (!site && error)
  return (
    <Box component={RouterLink} to={ROUTES.HOME} aria-label={`${site?.name ?? 'HMS Evolve'} home`} sx={{ minHeight: 40, textDecoration: 'none', ...sx }}>
      {isOurs && <Logo inverted={inverted} />}
      {site && <HospitalMark name={site.name} logo={site.logoAt && siteLogoUrl(SITE_SLUG, site.logoAt)} inverted={inverted} />}
    </Box>
  )
}

/** Signing in and up: the form on one side, and where the desk's screen is wide enough, the ward beside it. */
function AuthLayout() {
  const { site, isUnknown } = useSite()
  if (HOSPITAL_SLUG && isUnknown) return <NoHospital />

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 5fr) minmax(0, 6fr)' }, bgcolor: tokens.surface }}>
      {site && <title>{site.name}</title>}
      {site && <meta name="robots" content="noindex" />}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          position: 'sticky',
          top: 0,
          height: '100vh',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 4,
          overflow: 'hidden',
          p: { md: 5, lg: 6 },
          bgcolor: tokens.night,
          color: '#FFFFFF',
        }}
      >
        <Brand inverted sx={{ alignSelf: 'flex-start' }} />
        <WardWall />
        <Typography
          component="p"
          sx={{ maxWidth: 420, fontFamily: fonts.display, fontStretch: '80%', fontWeight: 700, fontSize: 'clamp(1.75rem, 2.6vw, 2.5rem)', lineHeight: 1.05, letterSpacing: '-0.015em', textWrap: 'balance' }}
        >
          Every bed, every patient, one board.
        </Typography>
      </Box>

      <Box component="main" sx={{ display: 'flex', flexDirection: 'column', justifyContent: { md: 'center' }, px: { xs: 2.5, sm: 5 }, py: { xs: 4, md: 6 } }}>
        <Box sx={{ width: '100%', maxWidth: 420, mx: 'auto' }}>
          <Brand sx={{ display: { xs: 'inline-block', md: 'none' }, mb: 5 }} />
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </Box>
      </Box>
      <ScrollRestoration />
    </Box>
  )
}

export default AuthLayout
