import Button from '@mui/material/Button'
import EntryList from '../record/EntryList.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { THIS_DEVICE } from '../../constants/account.js'
import { formatPastMoment } from '../../utils/hospitalTime.js'

/** Where someone is signed in. With `onSignOut(id)` each device but this one has a button; `signingOut` is the one under way. */
function DeviceList({ sessions, onSignOut, signingOut }) {
  return (
    <EntryList
      empty="Not signed in anywhere."
      items={sessions.map(({ id, device, ip, isThis, lastSeenAt, createdAt }) => ({
        id,
        title: device,
        chip: isThis && <StatusChip status="true" meta={THIS_DEVICE} />,
        lines: [`Signed in ${formatPastMoment(createdAt)}`],
        by: [!isThis && `Last used ${formatPastMoment(lastSeenAt)}`, ip && `from ${ip}`].filter(Boolean).join(', ').replace(/^f/, 'F'),
        action: onSignOut && !isThis && (
          <Button size="small" color="inherit" loading={signingOut === id} onClick={() => onSignOut(id)}>
            Sign out
          </Button>
        ),
      }))}
    />
  )
}

export default DeviceList
