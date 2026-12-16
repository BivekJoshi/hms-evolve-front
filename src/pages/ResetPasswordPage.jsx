import { Link as RouterLink, useLocation } from 'react-router'
import Alert from '@mui/material/Alert'
import Link from '@mui/material/Link'
import AuthPanel from '../components/common/AuthPanel.jsx'
import ResetPasswordForm from '../form/ResetPasswordForm.jsx'
import { ROUTES } from '../constants/routes.js'

/** Opened from the emailed link, which carries the token after the # so it never reaches a server log. */
function ResetPasswordPage() {
  const token = useLocation().hash.slice(1)

  return (
    <AuthPanel
      title="Set a new password"
      text="You'll be signed out on every device and can sign in again with the new password."
      footer={
        <span>
          <Link component={RouterLink} to={ROUTES.LOGIN} underline="hover" sx={{ fontWeight: 600 }}>
            Sign in
          </Link>
          {' · '}
          <Link component={RouterLink} to={ROUTES.FORGOT_PASSWORD} underline="hover">
            Ask for a new link
          </Link>
        </span>
      }
    >
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <Alert severity="error">This link is incomplete. Open it from the email again, or ask for a new one.</Alert>
      )}
    </AuthPanel>
  )
}

export default ResetPasswordPage
