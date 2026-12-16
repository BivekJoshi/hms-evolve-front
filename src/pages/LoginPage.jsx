import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Link from '@mui/material/Link'
import AuthPanel from '../components/common/AuthPanel.jsx'
import LoginCodeForm from '../form/LoginCodeForm.jsx'
import LoginForm from '../form/LoginForm.jsx'
import { SINGLE_HOSPITAL } from '../config/env.js'
import { ROUTES } from '../constants/routes.js'
import { useAuth } from '../hooks/useAuth.js'

function LoginPage() {
  const { notice } = useAuth()
  const [ticket, setTicket] = useState(null) // the password was right, the code is still to come
  const [reason, setReason] = useState(null)

  if (ticket) {
    return (
      <LoginCodeForm
        ticket={ticket}
        onStartAgain={(message) => {
          setReason(message)
          setTicket(null)
        }}
      />
    )
  }

  return (
    <AuthPanel
      title="Sign in"
      text={SINGLE_HOSPITAL ? 'Use the email and password your admin gave you.' : 'For hospital staff and platform administrators.'}
      footer={
        <>
          <span>
            <Link component={RouterLink} to={ROUTES.FORGOT_PASSWORD} underline="hover">
              Forgot your password?
            </Link>
          </span>
          {!SINGLE_HOSPITAL && (
            <span>
              New to HMS Evolve?{' '}
              <Link component={RouterLink} to={ROUTES.SIGNUP} underline="hover" sx={{ fontWeight: 600 }}>
                Register your hospital
              </Link>
            </span>
          )}
        </>
      }
    >
      {(reason ?? notice) && <Alert severity="info" sx={{ mb: 3 }}>{reason ?? notice}</Alert>}
      <LoginForm onNeedsCode={setTicket} />
    </AuthPanel>
  )
}

export default LoginPage
