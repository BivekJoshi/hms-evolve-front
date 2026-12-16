import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import DeviceList from '../account/DeviceList.jsx'
import ActionRow from '../common/ActionRow.jsx'
import PageLoader from '../common/PageLoader.jsx'
import Panel from '../common/Panel.jsx'
import { ROUTES } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useStaffAccess } from '../../hooks/useStaff.js'

/** How a member of staff signs in, for when a phone is lost or a computer was left open. `dialogs` are the page's, with `signOut` and `twoStep`. */
function SignInPanel({ person, dialogs }) {
  const { user } = useAuth()
  const { id, name } = person
  const { data: access, isPending, error } = useStaffAccess(id)
  const isOther = id !== user.id

  const signOut = () =>
    dialogs.open('signOut', { title: `Sign ${name} out everywhere?`, text: 'They can sign in again with their password. To keep them out, switch the account off on the staff list.', fields: [], toPayload: () => ({ id }), submitLabel: 'Sign out' })
  const turnOff = () =>
    dialogs.open('twoStep', { title: `Turn off two-step sign-in for ${name}?`, text: 'For someone who lost their phone and their recovery codes. Make sure it is really them who asks: after this their password alone is enough.', fields: [], toPayload: () => ({ id }), submitLabel: 'Turn off' })

  return (
    <Panel title="Signing in" note={access && (access.twoStepOn ? 'With a password and a code from their phone.' : 'With a password only.')}>
      {isPending && <PageLoader />}
      {error && <Alert severity="error">{error.message}</Alert>}
      {access && <DeviceList sessions={access.sessions} />}
      {access && !isOther && <Typography variant="body2" sx={{ mt: 2 }}><Link component={RouterLink} to={ROUTES.ACCOUNT}>Change your own sign-in on your account page</Link></Typography>}
      {access && isOther && (access.sessions.length > 0 || access.twoStepOn) && (
        <Box sx={{ mt: 2 }}>
          <ActionRow>
            {access.sessions.length > 0 && <Button variant="outlined" onClick={signOut}>Sign out everywhere</Button>}
            {access.twoStepOn && <Button color="inherit" onClick={turnOff}>Turn off two-step sign-in</Button>}
          </ActionRow>
        </Box>
      )}
    </Panel>
  )
}

export default SignInPanel
