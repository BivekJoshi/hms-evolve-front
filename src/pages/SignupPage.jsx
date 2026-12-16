import { Link as RouterLink } from 'react-router'
import Link from '@mui/material/Link'
import AuthPanel from '../components/common/AuthPanel.jsx'
import SignupForm from '../form/SignupForm.jsx'
import { ROUTES } from '../constants/routes.js'

function SignupPage() {
  return (
    <AuthPanel
      title="Register your hospital"
      text="Create your hospital's account. Next you'll verify the hospital; once we approve it, your team can start using HMS Evolve."
      footer={
        <span>
          Already registered?{' '}
          <Link component={RouterLink} to={ROUTES.LOGIN} underline="hover" sx={{ fontWeight: 600 }}>
            Sign in
          </Link>
        </span>
      }
    >
      <SignupForm />
    </AuthPanel>
  )
}

export default SignupPage
