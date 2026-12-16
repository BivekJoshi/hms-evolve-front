import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import Logo from '../components/common/Logo.jsx'
import { FOOTER_LINKS } from '../constants/navigation.js'
import { tokens } from '../theme/tokens.js'

const YEAR = new Date().getFullYear()

function Footer() {
  return (
    <Box component="footer" sx={{ py: 5, bgcolor: tokens.night, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
      <Container
        maxWidth="lg"
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 3,
        }}
      >
        <Logo inverted />
        <Box component="nav" sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', ml: { sm: 'auto' } }}>
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.to}
              component={RouterLink}
              to={link.to}
              underline="hover"
              sx={{ color: 'rgba(255,255,255,0.78)', fontSize: '0.9rem' }}
            >
              {link.label}
            </Link>
          ))}
        </Box>
        <Typography sx={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.85rem' }}>
          © {YEAR} HMS Evolve
        </Typography>
      </Container>
    </Box>
  )
}

export default Footer
