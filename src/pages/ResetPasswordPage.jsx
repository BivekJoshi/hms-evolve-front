import { Link as RouterLink, useLocation } from 'react-router'
import Alert from '@mui/material/Alert'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import ResetPasswordForm from '../form/ResetPasswordForm.jsx'
import { ROUTES } from '../constants/routes.js'
import { tokens } from '../theme/tokens.js'

/** Opened from the emailed link, which carries the token after the # so it never reaches a server log. */
function ResetPasswordPage() {
  const token = useLocation().hash.slice(1)

  return (
    <>
      <Paper variant="outlined" sx={{ p: { xs: 3, sm: 4 }, borderColor: tokens.line, borderRadius: 3 }}>
        <Typography variant="h2" component="h1" sx={{ fontSize: '2.25rem', mb: 1 }}>
          Set a new password
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          You'll be signed out on every device and can sign in again with the new password.
        </Typography>
        {token ? (
          <ResetPasswordForm token={token} />
        ) : (
          <Alert severity="error">This link is incomplete. Open it from the email again, or ask for a new one.</Alert>
        )}
      </Paper>
      <Typography variant="body2" sx={{ mt: 3, textAlign: 'center' }}>
        <Link component={RouterLink} to={ROUTES.LOGIN} underline="hover" sx={{ fontWeight: 600 }}>
          Sign in
        </Link>
        {' · '}
        <Link component={RouterLink} to={ROUTES.FORGOT_PASSWORD} underline="hover">
          Ask for a new link
        </Link>
      </Typography>
    </>
  )
}

export default ResetPasswordPage
