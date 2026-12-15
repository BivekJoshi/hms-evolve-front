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
import Logo from '../components/common/Logo.jsx'
import { getHomeRoute } from '../helper/session.js'
import { useAuth } from '../hooks/useAuth.js'
import { tokens } from '../theme/tokens.js'
import UserMenu from './UserMenu.jsx'

/** Where you are, from the route's `handle` ({ title, parent? }) in router/index.jsx. */
function PageTrail({ page }) {
  const title = (
    <Typography component="p" aria-current="page" noWrap sx={{ fontWeight: 600, fontSize: '1rem' }}>
      {page.title}
    </Typography>
  )
  if (!page.parent) return title

  return (
    <Breadcrumbs aria-label="Breadcrumb" separator={<ChevronRightOutlined sx={{ fontSize: 18 }} />}>
      <Link component={RouterLink} to={page.parent.to} underline="hover" color="text.secondary" sx={{ fontSize: '1rem' }}>
        {page.parent.label}
      </Link>
      {title}
    </Breadcrumbs>
  )
}

/**
 * The bar above every signed-in page. Its first button opens the sidebar on
 * phones and collapses it to an icon rail on desktop.
 */
function AppTopBar({ isDesktop, collapsed, onToggleNav }) {
  const { user, hospital } = useAuth()
  const page = useMatches().findLast((match) => match.handle?.title)?.handle

  const toggleLabel = !isDesktop ? 'Open navigation' : collapsed ? 'Expand sidebar' : 'Collapse sidebar'
  const ToggleIcon = isDesktop && !collapsed ? MenuOpenOutlined : MenuOutlined

  return (
    <AppBar
      position="sticky"
      elevation={0}
      color="inherit"
      sx={{ bgcolor: tokens.surface, borderBottom: `1px solid ${tokens.line}`, '@media print': { display: 'none' } }}
    >
      <Toolbar disableGutters sx={{ gap: 1.5, minHeight: { xs: 64 }, px: { xs: 1.5, sm: 2, md: 3 } }}>
        <IconButton edge="start" onClick={onToggleNav} aria-label={toggleLabel} sx={{ color: 'text.secondary' }}>
          <ToggleIcon />
        </IconButton>

        {isDesktop ? (
          page && <Box sx={{ minWidth: 0 }}><PageTrail page={page} /></Box>
        ) : (
          <Box
            component={RouterLink}
            to={getHomeRoute({ user, hospital })}
            aria-label="HMS Evolve home"
            sx={{ display: 'flex', textDecoration: 'none' }}
          >
            <Logo />
          </Box>
        )}

        <Box sx={{ ml: 'auto' }}>
          <UserMenu />
        </Box>
      </Toolbar>
    </AppBar>
  )
}

export default AppTopBar
