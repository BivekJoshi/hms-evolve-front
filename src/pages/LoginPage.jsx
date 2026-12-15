import { Link as RouterLink } from 'react-router'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import LoginForm from '../form/LoginForm.jsx'
import { ROUTES } from '../constants/routes.js'
import { tokens } from '../theme/tokens.js'

function LoginPage() {
  return (
    <>
      <Paper variant="outlined" sx={{ p: { xs: 3, sm: 4 }, borderColor: tokens.line, borderRadius: 3 }}>
        <Typography variant="h2" component="h1" sx={{ fontSize: '2.25rem', mb: 1 }}>
          Sign in
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          For hospital staff and platform administrators.
        </Typography>
        <LoginForm />
      </Paper>
      <Typography variant="body2" sx={{ mt: 3, textAlign: 'center' }}>
        New to HMS Evolve?{' '}
        <Link component={RouterLink} to={ROUTES.SIGNUP} underline="hover" sx={{ fontWeight: 600 }}>
          Register your hospital
        </Link>
      </Typography>
      <Typography variant="body2" sx={{ mt: 1, textAlign: 'center' }}>
        <Link component={RouterLink} to={ROUTES.HOME} underline="hover" color="text.secondary">
          Back to home page
        </Link>
      </Typography>
    </>
  )
}

export default LoginPage
