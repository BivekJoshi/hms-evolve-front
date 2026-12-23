import { Link as RouterLink, useMatches } from 'react-router'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Breadcrumbs from '@mui/material/Breadcrumbs'
import IconButton from '@mui/material/IconButton'
import Link from '@mui/material/Link'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import ChevronRightOutlined from '@mui/icons-material/ChevronRightOutlined'
import MenuOpenOutlined from '@mui/icons-material/MenuOpenOutlined'
import MenuOutlined from '@mui/icons-material/MenuOutlined'
import HospitalLogo from '../components/common/HospitalLogo.jsx'
import StatusChip from '../components/common/StatusChip.jsx'
import { HOSPITAL_STATUS } from '../constants/kyb.js'
import { getHomeRoute } from '../helper/session.js'
import { useAuth } from '../hooks/useAuth.js'
import { tokens } from '../theme/tokens.js'
import { BAR_HEIGHT } from './AppSidebar.jsx'
import NoticeBell from './NoticeBell.jsx'
import QuickSearch from './QuickSearch.jsx'
import ThemeMenu from './ThemeMenu.jsx'
import UserMenu from './UserMenu.jsx'

/**
 * Who the app is working for, then where you are in it: the hospital, or the
 * platform for super admins, and the page from the route's `handle`
 * ({ title, parent? }) in router/index.jsx. A phone has room for the last link only.
 */
function Trail({ workspace, home, page }) {
  const step = { fontSize: '0.875rem', lineHeight: 1.5 }
  const parent = page?.parent

  return (
    <Breadcrumbs
      aria-label="Breadcrumb"
      separator={<ChevronRightOutlined sx={{ fontSize: 16 }} />}
      sx={{
        minWidth: 0,
        '& .MuiBreadcrumbs-ol': { flexWrap: 'nowrap' },
        '& .MuiBreadcrumbs-li': { display: 'flex', minWidth: 0, whiteSpace: 'nowrap' },
        // The workspace gives way first, the page's own title only when nothing else can. So
        // many times over, as a title that is a hair too narrow is already cut short with dots.
        '& .MuiBreadcrumbs-li:first-of-type': { flexShrink: 100000 },
        // On a phone, where the workspace isn't shown, the parent does.
        '& .MuiBreadcrumbs-li:not(:first-of-type)': { flexShrink: { xs: 100, sm: 0 } },
        '& .MuiBreadcrumbs-li:last-of-type': { flexShrink: 1 },
        '& .MuiBreadcrumbs-separator': { mx: 0.75 },
        ...(parent && { '& .MuiBreadcrumbs-li:first-of-type, & .MuiBreadcrumbs-li:first-of-type + .MuiBreadcrumbs-separator': { display: { xs: 'none', sm: 'flex' } } }),
      }}
    >
      <Link component={RouterLink} to={home} underline="none" color="textPrimary" noWrap sx={{ ...step, fontWeight: 600 }}>
        {workspace}
      </Link>
      {parent && (
        <Link component={RouterLink} to={parent.to} underline="hover" color="textSecondary" noWrap sx={step}>
          {parent.label}
        </Link>
      )}
      {page && (
        <Typography component="span" aria-current="page" color="textSecondary" noWrap sx={step}>
          {page.title}
        </Typography>
      )}
    </Breadcrumbs>
  )
}

/**
 * The bar above every signed-in page. Its first button opens the sidebar on
 * phones and collapses it to an icon rail on desktop. `mayLoseWork()`: whether the page holds something not saved.
 */
function AppTopBar({ isDesktop, collapsed, onToggleNav, mayLoseWork }) {
  const { user, hospital } = useAuth()
  const page = useMatches().findLast((match) => match.handle?.title)?.handle
  const workspace = hospital?.name ?? 'Platform administration'

  const toggleLabel = !isDesktop ? 'Open navigation' : collapsed ? 'Expand sidebar' : 'Collapse sidebar'
  const ToggleIcon = isDesktop && !collapsed ? MenuOpenOutlined : MenuOutlined

  return (
    <AppBar
      position="sticky"
      elevation={0}
      color="inherit"
      sx={{ bgcolor: tokens.surface, borderBottom: `1px solid ${tokens.line}`, '@media print': { display: 'none' } }}
    >
      {/* Named in the browser tab too: people keep several open. */}
      <title>{page ? `${page.title} · HMS Evolve` : 'HMS Evolve'}</title>
      <Toolbar disableGutters sx={{ gap: 1, minHeight: { xs: BAR_HEIGHT - 1 }, px: { xs: 1, md: 2 } }}>
        <IconButton onClick={onToggleNav} aria-label={toggleLabel} sx={{ color: 'text.secondary' }}>
          <ToggleIcon sx={{ fontSize: 20 }} />
        </IconButton>
        <HospitalLogo at={hospital?.logoAt} height={28} maxWidth={96} sx={{ display: { xs: 'none', sm: 'block' } }} />
        <Trail workspace={workspace} home={getHomeRoute({ user, hospital })} page={page} />
        {/* Being verified is the normal state, and needs no label. */}
        {hospital && hospital.status !== 'ACTIVE' && (
          <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
            <StatusChip status={hospital.status} meta={HOSPITAL_STATUS} />
          </Box>
        )}
        <Box sx={{ ml: 'auto', flexShrink: 0, display: 'flex', alignItems: 'center', gap: { xs: 0.5, md: 1 } }}>
          <QuickSearch />
          <ThemeMenu />
          {hospital?.status === 'ACTIVE' && <NoticeBell />}
          <UserMenu mayLoseWork={mayLoseWork} />
        </Box>
      </Toolbar>
    </AppBar>
  )
}

export default AppTopBar
