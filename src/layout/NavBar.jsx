import { Link as RouterLink } from 'react-router'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Toolbar from '@mui/material/Toolbar'
import Logo from '../components/common/Logo.jsx'
import { NAV_HEIGHT, NAV_LINKS } from '../constants/navigation.js'
import { ROUTES } from '../constants/routes.js'
import { getHomeRoute } from '../helper/session.js'
import { useAuth } from '../hooks/useAuth.js'
import { tokens } from '../theme/tokens.js'

function NavBar() {
  const { isAuthenticated, user, hospital } = useAuth()

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        height: NAV_HEIGHT,
        bgcolor: `color-mix(in srgb, ${tokens.linen} 78%, transparent)`,
        backgroundImage: 'none',
        backdropFilter: 'blur(14px)',
        color: 'text.primary',
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: { xs: NAV_HEIGHT }, gap: { xs: 0.5, sm: 2 } }}>
          <Box
            component={RouterLink}
            to={ROUTES.HOME}
            aria-label="HMS Evolve home"
            sx={{ textDecoration: 'none', mr: 'auto' }}
          >
            <Logo />
          </Box>

          <Box component="nav" sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5 }}>
            {NAV_LINKS.map((link) => (
              <Button key={link.to} component={RouterLink} to={link.to} color="inherit">
                {link.label}
              </Button>
            ))}
          </Box>

          {isAuthenticated ? (
            <Button variant="outlined" component={RouterLink} to={getHomeRoute({ user, hospital })}>
              Open HMS Evolve
            </Button>
          ) : (
            <>
              <Button component={RouterLink} to={ROUTES.LOGIN} color="inherit" sx={{ flexShrink: 0, px: { xs: 1.25, sm: 2 } }}>
                Sign in
              </Button>
              <Button variant="outlined" component={RouterLink} to={ROUTES.SIGNUP} aria-label="Register hospital" sx={{ flexShrink: 0, px: { xs: 1.5, sm: 2 } }}>
                Register<Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, whiteSpace: 'pre' }}> hospital</Box>
              </Button>
            </>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  )
}

export default NavBar
