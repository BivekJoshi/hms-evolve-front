import { Suspense, useState } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Drawer from '@mui/material/Drawer'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import PageLoader from '../components/common/PageLoader.jsx'
import { tokens } from '../theme/tokens.js'
import AppSidebar from './AppSidebar.jsx'
import AppTopBar from './AppTopBar.jsx'

const SIDEBAR_WIDTH = 272
const RAIL_WIDTH = 72
const COLLAPSED_KEY = 'hms.sidebarCollapsed'

// Storage can throw (private browsing, blocked cookies); the sidebar then just opens expanded.
function readCollapsed() {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === '1'
  } catch {
    return false
  }
}

function saveCollapsed(collapsed) {
  try {
    localStorage.setItem(COLLAPSED_KEY, collapsed ? '1' : '0')
  } catch {
    // Not remembered next visit; nothing else depends on it.
  }
}

function SkipLink() {
  return (
    <Box
      component="a"
      href="#main-content"
      sx={{
        position: 'fixed',
        top: 12,
        left: 12,
        zIndex: (theme) => theme.zIndex.tooltip + 1,
        px: 2,
        py: 1,
        borderRadius: '8px',
        bgcolor: 'primary.main',
        color: 'primary.contrastText',
        fontWeight: 600,
        textDecoration: 'none',
        '@media print': { display: 'none' },
        transform: 'translateY(-200%)',
        '&:focus': { transform: 'none', outline: `3px solid ${tokens.amber}`, outlineOffset: 2 },
      }}
    >
      Skip to content
    </Box>
  )
}

/** The signed-in app: sidebar, top bar, and the page. */
function AppLayout() {
  const theme = useTheme()
  // noSsr reads the query on the first render, so desktop never flashes the phone layout.
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'), { noSsr: true })
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const [mobileOpen, setMobileOpen] = useState(false)

  const toggleNav = () => {
    if (!isDesktop) {
      setMobileOpen(true)
      return
    }
    setCollapsed(!collapsed)
    saveCollapsed(!collapsed)
  }

  const closeMobile = () => setMobileOpen(false)

  const width = collapsed ? RAIL_WIDTH : SIDEBAR_WIDTH
  const widthTransition = theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: collapsed ? theme.transitions.duration.leavingScreen : theme.transitions.duration.enteringScreen,
  })

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <SkipLink />

      {isDesktop ? (
        <Drawer
          variant="permanent"
          sx={{
            width,
            flexShrink: 0,
            transition: widthTransition,
            '@media print': { display: 'none' },
            '& .MuiDrawer-paper': {
              width,
              boxSizing: 'border-box',
              overflowX: 'hidden',
              borderRight: `1px solid ${tokens.line}`,
              transition: widthTransition,
            },
          }}
        >
          <AppSidebar collapsed={collapsed} />
        </Drawer>
      ) : (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={closeMobile}
          slotProps={{ paper: { sx: { width: SIDEBAR_WIDTH, maxWidth: '85vw' } } }}
        >
          <AppSidebar onNavigate={closeMobile} />
        </Drawer>
      )}

      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <AppTopBar isDesktop={isDesktop} collapsed={collapsed} onToggleNav={toggleNav} />
        <Box
          component="main"
          id="main-content"
          tabIndex={-1}
          sx={{ flex: 1, py: { xs: 3, md: 5 }, outline: 'none', '@media print': { p: 0 } }}
        >
          <Container maxWidth="lg">
            {/* Pages load when first opened; the menu stays while they do. */}
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </Container>
        </Box>
      </Box>
      <ScrollRestoration />
    </Box>
  )
}

export default AppLayout
