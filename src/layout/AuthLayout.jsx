import { Link as RouterLink, Outlet, ScrollRestoration } from 'react-router'
import Box from '@mui/material/Box'
import Logo from '../components/common/Logo.jsx'
import { ROUTES } from '../constants/routes.js'

function AuthLayout() {
  return (
    <Box
      component="main"
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        px: 2,
        py: 6,
      }}
    >
      <Box component={RouterLink} to={ROUTES.HOME} aria-label="HMS Evolve home" sx={{ textDecoration: 'none' }}>
        <Logo />
      </Box>
      <Box sx={{ width: '100%', maxWidth: 460 }}>
        <Outlet />
      </Box>
      <ScrollRestoration />
    </Box>
  )
}

export default AuthLayout
