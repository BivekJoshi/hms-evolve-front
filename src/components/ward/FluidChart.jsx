import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import { FLUID_KINDS, FLUIDS_IN } from '../../constants/wardChart.js'
import { groupDigits } from '../../utils/format.js'
import { formatDay, formatMoment } from '../../utils/hospitalTime.js'

const ml = (value) => `${groupDigits(value)} ml`

/** What went in and came out, added up by day, with the entries behind it. */
function FluidChart({ days, entries, canRecord, onIn, onOut, onMistake }) {
  const [open, setOpen] = useState(false)
  return (
    <Panel
      title="Fluids"
      action={
        canRecord && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button size="small" variant="outlined" onClick={onIn}>Add in</Button>
            <Button size="small" variant="outlined" onClick={onOut}>Add out</Button>
          </Box>
        )
      }
    >
      {days.length === 0 && <Typography color="textSecondary">Nothing recorded.</Typography>}
      {days.length > 0 && (
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Day</TableCell>
                <TableCell align="right">In</TableCell>
                <TableCell align="right">Out</TableCell>
                <TableCell align="right">Balance</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {days.map((row) => (
                <TableRow key={row.day}>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDay(row.day)}</TableCell>
                  <TableCell align="right">{ml(row.in)}</TableCell>
                  <TableCell align="right">{ml(row.out)}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>{row.balance > 0 ? '+' : ''}{ml(row.balance)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
      {entries.length > 0 && (
        <Button size="small" color="inherit" onClick={() => setOpen(!open)} sx={{ mt: 1, ml: -1 }}>
          {open ? 'Hide entries' : 'Show entries'}
        </Button>
      )}
      {open && (
        <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
          {entries.map((entry) => (
            <Box component="li" key={entry.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minHeight: 34 }}>
              <Typography variant="body2" sx={{ flex: 1, textDecoration: entry.cancelledAt ? 'line-through' : 'none' }}>
                {formatMoment(entry.measuredAt)} · {Object.hasOwn(FLUIDS_IN, entry.kind) ? 'In' : 'Out'} · {FLUID_KINDS[entry.kind]}, {ml(entry.amountMl)} · {entry.recordedBy}
              </Typography>
              {canRecord && !entry.cancelledAt && (
                <Button size="small" color="inherit" onClick={() => onMistake(entry)}>
                  Cancel entry
                </Button>
              )}
            </Box>
          ))}
        </Box>
      )}
    </Panel>
  )
}

export default FluidChart
