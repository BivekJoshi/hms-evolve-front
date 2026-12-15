import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import LoginForm from '../form/LoginForm.jsx'
import { SINGLE_HOSPITAL } from '../config/env.js'
import { ROUTES } from '../constants/routes.js'
import { useAuth } from '../hooks/useAuth.js'
import { tokens } from '../theme/tokens.js'

function LoginPage() {
  const { notice } = useAuth()

  return (
    <>
      <Paper variant="outlined" sx={{ p: { xs: 3, sm: 4 }, borderColor: tokens.line, borderRadius: 3 }}>
        <Typography variant="h2" component="h1" sx={{ fontSize: '2.25rem', mb: 1 }}>
          Sign in
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {SINGLE_HOSPITAL ? 'Use the email and password your admin gave you.' : 'For hospital staff and platform administrators.'}
        </Typography>
        {notice && <Alert severity="info" sx={{ mb: 3 }}>{notice}</Alert>}
        <LoginForm />
        <Typography variant="body2" sx={{ mt: 2, textAlign: 'center' }}>
          <Link component={RouterLink} to={ROUTES.FORGOT_PASSWORD} underline="hover">
            Forgot your password?
          </Link>
        </Typography>
      </Paper>
      {!SINGLE_HOSPITAL && (
        <>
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
      )}
    </>
  )
}

export default LoginPage
