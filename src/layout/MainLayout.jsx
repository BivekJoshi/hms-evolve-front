import { Suspense, useEffect } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import Box from '@mui/material/Box'
import GlobalStyles from '@mui/material/GlobalStyles'
import { ThemeProvider } from '@mui/material/styles'
import PageLoader from '../components/common/PageLoader.jsx'
import { save } from '../helper/savedChoice.js'
import Look from '../theme/Look.jsx'
import { studioStyles } from '../theme/palette.js'
import studioTheme from '../theme/studio.js'
import Footer from './Footer.jsx'
import NavBar from './NavBar.jsx'

/** Our own public pages: always dark, with a type of their own, also for someone whose hospital has other colours. */
function MainLayout() {
  // So that the next visit starts dark, before the app has loaded (public/theme-start.js).
  useEffect(() => save('hms.darkHome', 'true'), [])

  return (
    <ThemeProvider theme={studioTheme}>
      {/* Behind the page, where it is pulled past its end, and the scroll bar beside it. */}
      <GlobalStyles styles={{ '@media screen': { 'html:root:root': { colorScheme: 'dark' }, body: { backgroundColor: studioStyles['@media screen']['--hms-linen'] } } }} />
      <Look styles={studioStyles} sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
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
