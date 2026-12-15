import { Link as RouterLink } from 'react-router'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import ForgotPasswordForm from '../form/ForgotPasswordForm.jsx'
import { ROUTES } from '../constants/routes.js'
import { tokens } from '../theme/tokens.js'

function ForgotPasswordPage() {
  return (
    <>
      <Paper variant="outlined" sx={{ p: { xs: 3, sm: 4 }, borderColor: tokens.line, borderRadius: 3 }}>
        <Typography variant="h2" component="h1" sx={{ fontSize: '2.25rem', mb: 1 }}>
          Forgot your password?
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Enter the email you sign in with. We'll send you a link to set a new password.
        </Typography>
        <ForgotPasswordForm />
      </Paper>
      <Typography variant="body2" sx={{ mt: 3, textAlign: 'center' }}>
        <Link component={RouterLink} to={ROUTES.LOGIN} underline="hover" sx={{ fontWeight: 600 }}>
          Back to sign in
        </Link>
      </Typography>
    </>
  )
}

export default ForgotPasswordPage
