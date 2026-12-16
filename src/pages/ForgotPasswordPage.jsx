import { Link as RouterLink } from 'react-router'
import Link from '@mui/material/Link'
import AuthPanel from '../components/common/AuthPanel.jsx'
import ForgotPasswordForm from '../form/ForgotPasswordForm.jsx'
import { ROUTES } from '../constants/routes.js'

function ForgotPasswordPage() {
  return (
    <AuthPanel
      title="Forgot your password?"
      text="Enter the email you sign in with. We'll send you a link to set a new password."
      footer={
        <span>
          <Link component={RouterLink} to={ROUTES.LOGIN} underline="hover" sx={{ fontWeight: 600 }}>
            Back to sign in
          </Link>
        </span>
      }
    >
      <ForgotPasswordForm />
    </AuthPanel>
  )
}

export default ForgotPasswordPage
