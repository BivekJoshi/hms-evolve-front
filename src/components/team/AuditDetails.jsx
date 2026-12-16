import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'
import { ROLE_LABELS } from '../../constants/roles.js'
import { formatPastMoment } from '../../utils/hospitalTime.js'

/** "unitPrice" as "Unit price". */
const sayField = (name) => `${name[0].toUpperCase()}${name.slice(1).replace(/([A-Z])/g, (letter) => ` ${letter.toLowerCase()}`)}`
const sayValue = (value) => (typeof value === 'boolean' ? (value ? 'Yes' : 'No') : typeof value === 'object' ? JSON.stringify(value, null, 1) : String(value))

function Facts({ rows }) {
  return (
    <Box component="dl" sx={{ display: 'grid', gridTemplateColumns: 'minmax(96px, auto) minmax(0, 1fr)', columnGap: 2, rowGap: 0.75, m: 0 }}>
      {rows.filter(([, value]) => value).map(([label, value]) => (
        <Box key={label} sx={{ display: 'contents' }}>
          <Typography component="dt" variant="body2" color="textSecondary">{label}</Typography>
          <Typography component="dd" variant="body2" sx={{ m: 0, overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>{value}</Typography>
        </Box>
      ))}
    </Box>
  )
}

/** One entry of the audit log, with what was entered where that is kept. */
function AuditDetails({ entry, onClose }) {
  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{entry.text}</DialogTitle>
      <DialogContent>
        <Facts
          rows={[
            ['Who', `${entry.user.name}, ${ROLE_LABELS[entry.user.role].toLowerCase()}`],
            ['When', formatPastMoment(entry.createdAt)],
            ['About', entry.patient ? `${entry.patient.name}, patient ${entry.patient.patientNo}` : entry.subject],
            ['From', entry.ip],
            ['Request', entry.address],
          ]}
        />
        {entry.details && (
          <>
            <Typography variant="h3" sx={{ mt: 3, mb: 1 }}>What was entered</Typography>
            <Facts rows={Object.entries(entry.details).map(([name, value]) => [sayField(name), sayValue(value)])} />
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  )
}

export default AuditDetails
