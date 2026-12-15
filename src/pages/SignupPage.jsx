import { Link as RouterLink } from 'react-router'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import SignupForm from '../form/SignupForm.jsx'
import { ROUTES } from '../constants/routes.js'
import { tokens } from '../theme/tokens.js'

function SignupPage() {
  return (
    <>
      <Paper variant="outlined" sx={{ p: { xs: 3, sm: 4 }, borderColor: tokens.line, borderRadius: 3 }}>
        <Typography variant="h2" component="h1" sx={{ fontSize: '2.25rem', mb: 1 }}>
          Register your hospital
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          Create your hospital's account. Next you'll verify the hospital; once we approve it, your
          team can start using HMS Evolve.
        </Typography>
        <SignupForm />
      </Paper>
      <Typography variant="body2" sx={{ mt: 3, textAlign: 'center' }}>
        Already registered?{' '}
        <Link component={RouterLink} to={ROUTES.LOGIN} underline="hover" sx={{ fontWeight: 600 }}>
          Sign in
        </Link>
      </Typography>
    </>
  )
}

export default SignupPage
