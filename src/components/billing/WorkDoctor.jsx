import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { formatMoment } from '../../utils/hospitalTime.js'

/** Who carried a service out, what was corrected about it, and `onChange` to name or correct them. */
function WorkDoctor({ line: { description, isOperation, carriedOutBy, doctorChanges = [] }, onChange }) {
  if (isOperation) return null
  return (
    <Box>
      {carriedOutBy && <Typography variant="body2">Carried out by {carriedOutBy.name}</Typography>}
      {doctorChanges.map((change, index) => (
        <Typography key={index} variant="body2" color="textSecondary">
          {change.reason ? `Changed from ${change.before ?? 'nobody'} to ${change.doctor ?? 'nobody'}: ${change.reason}. ` : `${change.doctor ?? 'Nobody'} named later. `}
          {change.createdBy}, {formatMoment(change.createdAt)}
        </Typography>
      ))}
      {onChange && <Button size="small" sx={{ ml: -1.25 }} onClick={onChange} aria-label={`${carriedOutBy ? 'Correct' : 'Say'} who carried out ${description}`}>{carriedOutBy ? 'Correct the doctor' : 'Name the doctor'}</Button>}
    </Box>
  )
}

export default WorkDoctor
