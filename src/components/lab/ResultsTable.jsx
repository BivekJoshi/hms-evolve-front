import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { describeRange, RESULT_FLAGS } from '../../constants/lab.js'
import { tokens } from '../../theme/tokens.js'
import { groupDigits } from '../../utils/format.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

/** One test's results: value, what is normal, and a word when it isn't. `isReplaced` strikes it through. */
function ResultsTable({ report, isReplaced = false }) {
  const cell = { py: 0.5, pr: 1.5, textAlign: 'left', verticalAlign: 'top', borderTop: `1px solid ${tokens.line}` }
  return (
    <Box>
      <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem', textDecoration: isReplaced ? 'line-through' : 'none', color: isReplaced ? 'text.secondary' : undefined }}>
        <tbody>
          {report.results.map((result) => {
            const flag = RESULT_FLAGS[result.flag]
            return (
              <tr key={result.position}>
                <Box component="th" scope="row" sx={{ ...cell, width: '42%', fontWeight: 400 }}>{result.name}</Box>
                <Box component="td" sx={{ ...cell, width: '30%', fontWeight: 700, color: flag && !isReplaced ? 'error.main' : undefined }}>
                  {groupDigits(result.value)} {result.unit}
                  {flag && ` · ${flag}`}
                </Box>
                <Box component="td" sx={{ ...cell, pr: 0, color: 'text.secondary' }}>{describeRange(result)}</Box>
              </tr>
            )
          })}
        </tbody>
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
        {isReplaced && 'Replaced. '}
        {report.reason && `Corrected: ${report.reason}. `}
        {report.enteredBy}, {formatDay(report.createdAt)}, {formatTime(report.createdAt)}
      </Typography>
    </Box>
  )
}

export default ResultsTable
