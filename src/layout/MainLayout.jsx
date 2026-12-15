import { Outlet, ScrollRestoration } from 'react-router'
import Box from '@mui/material/Box'
import NavBar from './NavBar.jsx'
import Footer from './Footer.jsx'

function MainLayout() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <NavBar />
      <Box component="main" sx={{ flex: 1 }}>
        <Outlet />
      </Box>
      <Footer />
      <ScrollRestoration />
    </Box>
  )
}

export default MainLayout
