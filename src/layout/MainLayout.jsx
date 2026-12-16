import { Suspense } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import Box from '@mui/material/Box'
import { ThemeProvider } from '@mui/material/styles'
import Look from '../theme/Look.jsx'
import { siteTheme } from '../theme/theme.js'
import { useHospitalTheme } from '../hooks/useHospitalTheme.js'
import PageLoader from '../components/common/PageLoader.jsx'
import NavBar from './NavBar.jsx'
import Footer from './Footer.jsx'

/** Our own public pages, in their larger type, and in our colours also for someone whose hospital has others. */
function MainLayout() {
  const { isDark } = useHospitalTheme()
  return (
    <ThemeProvider theme={siteTheme}>
      <Look colors={{}} isDark={isDark} sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <NavBar />
        <Box component="main" sx={{ flex: 1 }}>
          <Suspense fallback={<PageLoader fullScreen />}>
            <Outlet />
          </Suspense>
        </Box>
        <Footer />
        <ScrollRestoration />
      </Look>
    </ThemeProvider>
  )
}

export default MainLayout
