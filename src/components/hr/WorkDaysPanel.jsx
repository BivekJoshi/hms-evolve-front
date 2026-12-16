import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import ChevronLeftOutlined from '@mui/icons-material/ChevronLeftOutlined'
import ChevronRightOutlined from '@mui/icons-material/ChevronRightOutlined'
import ReportText from './ReportText.jsx'
import Panel from '../common/Panel.jsx'
import { sayTimes } from '../../constants/hr.js'
import { useWorkDays } from '../../hooks/useHr.js'
import { tokens } from '../../theme/tokens.js'
import { formatDay, formatMonth, hospitalDay, monthOf, moveDay } from '../../utils/hospitalTime.js'

/**
 * A month of someone's days: how long they worked, and what they wrote. Without a
 * `personId` it is one's own, and `onWrite(day, report)` opens today's or yesterday's.
 */
function WorkDaysPanel({ title, note, personId, onWrite }) {
  const today = hospitalDay()
  const [month, setMonth] = useState(today.slice(0, 7))
  const { data, isPending, error } = useWorkDays({ personId, month })
  const go = (back) => setMonth(monthOf(`${month}-01`, back).from.slice(0, 7))
  const canWrite = (day) => onWrite && day >= moveDay(today, -1)

  return (
    <Panel
      title={title}
      note={note}
      action={
        <Box sx={{ display: 'flex', alignItems: 'center', '@media print': { display: 'none' } }}>
          <IconButton onClick={() => go(1)} aria-label="The month before"><ChevronLeftOutlined /></IconButton>
          <Typography aria-live="polite" sx={{ fontWeight: 600, minWidth: 120, textAlign: 'center' }}>{formatMonth(month)}</Typography>
          <IconButton onClick={() => go(-1)} disabled={month >= today.slice(0, 7)} aria-label="The month after"><ChevronRightOutlined /></IconButton>
        </Box>
      }
    >
      {isPending && <Skeleton variant="rounded" height={96} />}
      {error && <Alert severity="error">{error.message}</Alert>}
      {data?.days.length === 0 && <Typography color="textSecondary">No days at work in this month.</Typography>}
      {data?.days.map(({ day, report, ...times }) => (
        <Box key={day} sx={{ py: 1.5, borderTop: `1px solid ${tokens.line}` }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 2, minHeight: 32 }}>
            <Typography sx={{ fontWeight: 600 }}>{formatDay(day)}</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {times.workedMinutes > 0 && <Typography variant="body2" color="textSecondary">{sayTimes(times)}</Typography>}
              {canWrite(day) && <Button size="small" onClick={() => onWrite(day, report)}>{report ? 'Change' : 'Write'}</Button>}
            </Box>
          </Box>
          {report ? <ReportText report={report} /> : <Typography variant="body2" color="textSecondary">No report written</Typography>}
        </Box>
      ))}
    </Panel>
  )
}

export default WorkDaysPanel
