import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import StatusChip from '../common/StatusChip.jsx'
import { DAY_RATINGS } from '../../constants/hr.js'
import { tokens } from '../../theme/tokens.js'

/** What someone wrote about a day: what holds them up first, then the day itself. */
function ReportText({ report }) {
  return (
    <Box sx={{ display: 'grid', gap: 1, justifyItems: 'start' }}>
      {report.blocker && (
        <Box sx={{ justifySelf: 'stretch', px: 1.5, py: 1, borderRadius: '6px', bgcolor: tokens.amberTint }}>
          <Typography variant="body2" sx={{ fontWeight: 600, color: tokens.amberInk }}>Held up</Typography>
          <Typography sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{report.blocker}</Typography>
        </Box>
      )}
      {report.text && <Typography sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{report.text}</Typography>}
      {report.rating && <StatusChip status={report.rating} meta={DAY_RATINGS} />}
    </Box>
  )
}

export default ReportText
