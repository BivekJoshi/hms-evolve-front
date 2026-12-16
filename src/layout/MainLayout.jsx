import { Suspense } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import Box from '@mui/material/Box'
import { ThemeProvider } from '@mui/material/styles'
import { siteTheme } from '../theme/theme.js'
import PageLoader from '../components/common/PageLoader.jsx'
import NavBar from './NavBar.jsx'
import Footer from './Footer.jsx'

/** The public pages, in their larger type. */
function MainLayout() {
  return (
    <ThemeProvider theme={siteTheme}>
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <NavBar />
        <Box component="main" sx={{ flex: 1 }}>
          <Suspense fallback={<PageLoader fullScreen />}>
            <Outlet />
          </Suspense>
        </Box>
        <Footer />
        <ScrollRestoration />
      </Box>
    </ThemeProvider>
  )
}

export default MainLayout
