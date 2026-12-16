import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import DeviceList from './DeviceList.jsx'
import Panel from '../common/Panel.jsx'
import { useSignOutDevice, useSignOutOthers } from '../../hooks/useAuth.js'

/** Where you are signed in yourself. */
function DevicesPanel({ sessions }) {
  const one = useSignOutDevice()
  const others = useSignOutOthers()
  const error = one.error ?? others.error

  return (
    <Panel
      title="Where you are signed in"
      note="Don’t know one of them? Sign it out and change your password."
      action={sessions.length > 2 && <Button size="small" variant="outlined" loading={others.isPending} onClick={() => others.mutate()}>Sign out all others</Button>}
    >
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error.message}</Alert>}
      <DeviceList sessions={sessions} onSignOut={(id) => one.mutate(id)} signingOut={one.isPending ? one.variables : null} />
    </Panel>
  )
}

export default DevicesPanel
