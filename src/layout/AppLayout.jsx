import { Fragment, Suspense, useRef, useState } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import Box from '@mui/material/Box'
import Drawer from '@mui/material/Drawer'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import PageLoader from '../components/common/PageLoader.jsx'
import { readSaved, save } from '../helper/savedChoice.js'
import { useAuth } from '../hooks/useAuth.js'
import { useCalendar } from '../hooks/useCalendar.js'
import { tokens } from '../theme/tokens.js'
import AppSidebar, { RAIL_WIDTH, SIDEBAR_WIDTH } from './AppSidebar.jsx'
import AppTopBar from './AppTopBar.jsx'
import CriticalBanner from './CriticalBanner.jsx'

const NARROW = 1200 // below this, an open sidebar pushes a table's buttons out of view
const COLLAPSED_KEY = 'hms.sidebarCollapsed'

/** As the person left it. Until they choose, it starts collapsed on a small screen. */
function readCollapsed() {
  const saved = readSaved(COLLAPSED_KEY)
  return saved === null ? window.innerWidth < NARROW : saved === '1'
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
  const { hospital, can } = useAuth()
  // noSsr reads the query on the first render, so desktop never flashes the phone layout.
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'), { noSsr: true })
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const [mobileOpen, setMobileOpen] = useState(false)
  const calendar = useCalendar()
  const page = `${calendar}${useLocation().pathname}`
  const typedOn = useRef(null)

  // What is typed in a dialog, or saved and gone with it, is not on the page itself.
  const noteTyping = ({ currentTarget, target }) => {
    if (currentTarget.contains(target)) typedOn.current = page
  }
  // A page that guards its work answers as if the tab were about to close (useUnsavedChanges).
  const mayLoseWork = () => typedOn.current === page || !window.dispatchEvent(new Event('beforeunload', { cancelable: true }))

  const toggleNav = () => {
    if (!isDesktop) {
      setMobileOpen(true)
      return
    }
    setCollapsed(!collapsed)
    save(COLLAPSED_KEY, collapsed ? '0' : '1')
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
        <AppTopBar isDesktop={isDesktop} collapsed={collapsed} onToggleNav={toggleNav} mayLoseWork={mayLoseWork} />
        <Box
          component="main"
          id="main-content"
          tabIndex={-1}
          onInput={noteTyping}
          sx={{ flex: 1, px: { xs: 2, md: 3 }, pt: { xs: 2.5, md: 3 }, pb: { xs: 4, md: 3 }, outline: 'none', '@media print': { p: 0 } }}
        >
          {/* Another calendar, and the page starts again: that writes all its dates anew (useCalendar). */}
          <Fragment key={calendar}>
            {hospital?.status === 'ACTIVE' && (can('consultation:write') || can('lab:work')) && <CriticalBanner />}
            {/* Pages load when first opened; the menu stays while they do. */}
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </Fragment>
        </Box>
      </Box>
      <ScrollRestoration />
    </Box>
  )
}

export default AppLayout
