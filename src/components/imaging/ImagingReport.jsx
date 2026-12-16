import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { tokens } from '../../theme/tokens.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

/** One report: the conclusion first, because that is what a doctor looks for. */
function ImagingReport({ report, isReplaced = false }) {
  return (
    <Box sx={{ ...(isReplaced && { pl: 1.5, borderLeft: `3px solid ${tokens.line}`, opacity: 0.75 }) }}>
      <Typography sx={{ fontWeight: 600, whiteSpace: 'pre-line' }}>{report.impression}</Typography>
      <Typography sx={{ whiteSpace: 'pre-line', mt: 0.5 }}>{report.findings}</Typography>
      <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5 }}>
        {isReplaced && 'Replaced. '}
        {report.reason && `Corrected: ${report.reason}. `}
        {report.readBy && `Read by ${report.readBy}. `}
        {report.writtenBy}, {formatDay(report.createdAt)}, {formatTime(report.createdAt)}
      </Typography>
    </Box>
  )
}

export default ImagingReport
