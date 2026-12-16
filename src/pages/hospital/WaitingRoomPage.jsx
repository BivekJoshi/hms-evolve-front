import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import OpenInNewOutlined from '@mui/icons-material/OpenInNewOutlined'
import Columns from '../../components/common/Columns.jsx'
import DataTable from '../../components/common/DataTable.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import { boardPath, doctorPath } from '../../constants/routes.js'
import { useTurnOffBoard, useTurnOnBoard, useWaitingRoom } from '../../hooks/useQueue.js'
import { fonts, tokens } from '../../theme/tokens.js'

const columns = [
  { label: 'Doctor', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> },
  { label: 'Room', render: (row) => row.room ?? <Typography color="textSecondary">Not set: the screen shows the doctor’s name</Typography> },
  {
    label: 'Actions',
    align: 'right',
    render: (row) => (
      <Button size="small" variant="outlined" component={RouterLink} to={doctorPath(row.id)}>
        {row.room ? 'Change' : 'Set room'}
      </Button>
    ),
  },
]

/** The screen in the waiting room: its address, and the room each doctor calls patients to. */
function WaitingRoomPage() {
  const { data: waitingRoom, isPending, error } = useWaitingRoom()
  const turnOn = useTurnOnBoard()
  const turnOff = useTurnOffBoard()
  const [copied, setCopied] = useState(false)

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { code, doctors } = waitingRoom
  const address = code && `${window.location.origin}${boardPath(code)}`
  const busy = turnOn.isPending || turnOff.isPending
  const failed = turnOn.error ?? turnOff.error

  return (
    <Box>
      <PageHeader title="Waiting room" description="A screen for the wall that shows which token goes to which room. It shows no names." />
      {failed && <Alert severity="error" sx={{ mb: 2 }}>{failed.message}</Alert>}
      <Columns
        sideWidth={420}
        side={
          <Panel title="Screen">
            {!code && (
              <>
                <Typography sx={{ mb: 2 }}>The screen is off.</Typography>
                <Button variant="contained" loading={busy} onClick={() => turnOn.mutate()}>
                  Turn on
                </Button>
              </>
            )}
            {code && (
              <>
                <Typography sx={{ mb: 1 }}>Open this address on the waiting-room TV. Nobody has to sign in.</Typography>
                <Typography sx={{ fontFamily: fonts.mono, fontSize: '0.85rem', overflowWrap: 'anywhere', p: 1.5, mb: 2, border: `1px solid ${tokens.line}`, borderRadius: 1, bgcolor: tokens.wash }}>{address}</Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  <Button variant="contained" startIcon={<OpenInNewOutlined />} href={address} target="_blank" rel="noopener">
                    Open screen
                  </Button>
                  <Button variant="outlined" color="inherit" onClick={() => navigator.clipboard.writeText(address).then(() => setCopied(true))}>
                    {copied ? 'Copied' : 'Copy address'}
                  </Button>
                </Box>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2, pt: 2, borderTop: `1px solid ${tokens.line}` }}>
                  <Button
                    color="inherit"
                    disabled={busy}
                    onClick={() => {
                      setCopied(false)
                      turnOn.mutate()
                    }}
                  >
                    New address
                  </Button>
                  <Button color="error" disabled={busy} onClick={() => turnOff.mutate()}>
                    Turn off
                  </Button>
                </Box>
                <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>With a new address, the old one stops working.</Typography>
              </>
            )}
          </Panel>
        }
      >
        <DataTable query={{ data: doctors }} columns={columns} empty="No doctors yet." />
      </Columns>
    </Box>
  )
}

export default WaitingRoomPage
