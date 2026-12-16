import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { handoversPath } from '../../constants/routes.js'
import { formatMoment } from '../../utils/hospitalTime.js'

/** A ward's name above its patients, and its last handover: a colleague signs that they have taken over. */
function WardHandover({ ward, onGive, onTake, isTaking }) {
  const { handover } = ward
  return (
    <Box sx={{ mb: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="h3" component="h2">{ward.name} ({ward.shownPatients.length})</Typography>
          {handover?.takenAt && <Typography variant="body2" color="textSecondary">{handover.takenBy} took over from {handover.givenBy}, {formatMoment(handover.takenAt)}</Typography>}
        </Box>
        <Box sx={{ display: 'flex', gap: 1, '@media print': { display: 'none' } }}>
          {handover && <Button size="small" color="inherit" component={RouterLink} to={handoversPath(ward.id)}>Earlier handovers</Button>}
          <Button size="small" variant="outlined" onClick={() => onGive(ward)}>Hand over</Button>
        </Box>
      </Box>
      {handover && !handover.takenAt && (
        <Alert
          severity="warning"
          sx={{ mt: 1, '@media print': { display: 'none' } }}
          action={
            handover.canTake && (
              <Button color="inherit" size="small" loading={isTaking} onClick={() => onTake(handover)}>
                I have taken over
              </Button>
            )
          }
        >
          <strong>{handover.givenBy} handed over, {formatMoment(handover.givenAt)}.</strong> {handover.canTake ? '' : 'A colleague has to confirm it.'}
          {handover.note && <Box sx={{ whiteSpace: 'pre-line' }}>{handover.note}</Box>}
          {handover.lateReason && <Box>Why something was late: {handover.lateReason}</Box>}
        </Alert>
      )}
    </Box>
  )
}

export default WardHandover
