import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { describeFlag, describeRange } from '../../constants/lab.js'
import { CRITICAL_STATUS } from '../../constants/labSafety.js'
import { tokens } from '../../theme/tokens.js'
import { groupDigits } from '../../utils/format.js'
import { formatDay, formatMoment, formatTime } from '../../utils/hospitalTime.js'

/** What became of a critical result. */
function CriticalNote({ critical }) {
  const { status, answeredBy, toldName, answer, answeredAt } = critical
  if (status === 'OPEN') return <Typography variant="body2" sx={{ mt: 0.5, color: 'error.main', fontWeight: 600 }}>Critical. No doctor has answered yet.</Typography>
  if (status === 'REPLACED') return null
  return (
    <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 600 }}>
      {status === 'TOLD' ? `Critical. ${answeredBy} told ${toldName} by phone` : `Critical. ${CRITICAL_STATUS.SEEN.label}, ${answeredBy}`}, {formatMoment(answeredAt)}
      {answer && `: ${answer}`}
    </Typography>
  )
}

/** One test's results: value, what is normal, and a word when it isn't. `isReplaced` strikes it through. */
function ResultsTable({ report, isReplaced = false }) {
  const cell = { py: 0.5, pr: 1.5, textAlign: 'left', verticalAlign: 'top', borderTop: `1px solid ${tokens.line}` }
  return (
    <Box>
      <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem', textDecoration: isReplaced ? 'line-through' : 'none', color: isReplaced ? 'text.secondary' : undefined }}>
        <tbody>
          {report.results.map((result) => {
            const flag = describeFlag(result.flag, result.isCritical)
            return (
              <tr key={result.position}>
                <Box component="th" scope="row" sx={{ ...cell, width: '38%', fontWeight: 400 }}>{result.name}</Box>
                <Box component="td" sx={{ ...cell, width: '34%', fontWeight: 700, color: flag && !isReplaced ? 'error.main' : undefined }}>
                  <Box component="span" sx={{ whiteSpace: result.value.length < 16 ? 'nowrap' : undefined }}>{groupDigits(result.value)} {result.unit}</Box>
                  {flag && <Box component="span" sx={{ display: 'block', fontSize: '0.875rem' }}>{flag}</Box>}
                </Box>
                <Box component="td" sx={{ ...cell, pr: 0, color: 'text.secondary' }}>{describeRange(result)}</Box>
              </tr>
            )
          })}
        </tbody>
      </Box>
      {report.critical && <CriticalNote critical={report.critical} />}
      <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5 }}>
        {isReplaced && 'Replaced. '}
        {report.reason && `Corrected: ${report.reason}. `}
        {report.controlReason && `Entered although the control was not in order: ${report.controlReason}. `}
        {report.enteredBy}, {formatDay(report.createdAt)}, {formatTime(report.createdAt)}
      </Typography>
    </Box>
  )
}

export default ResultsTable
