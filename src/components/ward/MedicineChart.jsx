import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { HIGH_ALERT, TIME_CRITICAL } from '../../constants/pharmacy.js'
import { describeDose } from '../../constants/visit.js'
import { OUTCOMES } from '../../constants/wardChart.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoment } from '../../utils/hospitalTime.js'

const SHOWN = 4

function Entry({ entry, onMistake }) {
  const isCancelled = Boolean(entry.cancelledAt)
  return (
    <Box component="li" sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 1.5, rowGap: 0.25, minHeight: 34 }}>
      <Typography sx={{ minWidth: 84, fontWeight: 600, textDecoration: isCancelled ? 'line-through' : 'none' }}>{formatMoment(entry.givenAt)}</Typography>
      {isCancelled ? <StatusChip status="X" meta={{ X: { label: 'Mistake', color: 'default' } }} /> : <StatusChip status={entry.outcome} meta={OUTCOMES} />}
      <Typography variant="body2" color="textSecondary" sx={{ flex: 1, minWidth: 140 }}>
        {[entry.dose, entry.note, entry.recordedBy, entry.checkedBy && `checked by ${entry.checkedBy}`, isCancelled && entry.cancelReason].filter(Boolean).join(' · ')}
        {entry.needsCheck && !entry.checkedBy && !isCancelled && <Box component="span" sx={{ fontWeight: 600, color: tokens.amberInk }}> · not checked by a second person</Box>}
      </Typography>
      {onMistake && !isCancelled && (
        <Button size="small" color="inherit" onClick={() => onMistake(entry)}>
          Cancel entry
        </Button>
      )}
    </Box>
  )
}

function Medicine({ medicine, canRecord, canStop, onRecord, onStop, onMistake }) {
  const [showsAll, setShowsAll] = useState(false)
  const { entries, stop, due } = medicine
  const shown = showsAll ? entries : entries.slice(0, SHOWN)

  return (
    <Box sx={{ py: 1.75, borderTop: `1px solid ${tokens.line}` }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1 }}>
        <Box sx={{ flex: 1, minWidth: 200 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 1 }}>
            <Typography sx={{ fontWeight: 700, color: stop ? 'text.secondary' : 'text.primary' }}>{medicine.name}</Typography>
            {medicine.isHighAlert && <StatusChip status="YES" meta={HIGH_ALERT} />}
            {medicine.isTimeCritical && <StatusChip status="YES" meta={TIME_CRITICAL} />}
          </Box>
          <Typography variant="body2">{[describeDose(medicine), medicine.instructions].filter(Boolean).join(' · ')}</Typography>
          <Typography variant="body2" color="textSecondary">
            Ordered by {medicine.orderedBy}, {formatMoment(medicine.orderedAt)}
          </Typography>
          {due && (
            <Typography variant="body2" sx={{ fontWeight: 600, color: due.isLate ? 'error.main' : 'text.secondary' }}>
              {due.isLate ? 'Late: due since' : 'Next dose'} {formatMoment(due.dueAt)}
            </Typography>
          )}
          {stop && (
            <Typography variant="body2" sx={{ color: 'error.main', fontWeight: 600 }}>
              Stopped by {stop.stoppedBy}, {formatMoment(stop.stoppedAt)}
              {stop.reason && `: ${stop.reason}`}
            </Typography>
          )}
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {canStop && !stop && (
            <Button size="small" color="error" onClick={() => onStop(medicine)}>
              Stop
            </Button>
          )}
          {canRecord && (
            <Button size="small" variant={stop ? 'outlined' : 'contained'} color={stop ? 'inherit' : 'primary'} onClick={() => onRecord(medicine)}>
              Record dose
            </Button>
          )}
        </Box>
      </Box>
      {entries.length > 0 && (
        <Box component="ul" sx={{ listStyle: 'none', m: 0, mt: 1, p: 0 }}>
          {shown.map((entry) => (
            <Entry key={entry.id} entry={entry} onMistake={canRecord && onMistake} />
          ))}
        </Box>
      )}
      {entries.length > SHOWN && (
        <Button size="small" color="inherit" onClick={() => setShowsAll(!showsAll)} sx={{ ml: -1 }}>
          {showsAll ? 'Show fewer' : `Show all ${entries.length}`}
        </Button>
      )}
    </Box>
  )
}

/** Every medicine ordered for the stay, with each dose given or not. Stopped ones come last. */
function MedicineChart({ medicines, ...actions }) {
  const inOrder = [...medicines.filter((medicine) => !medicine.stop), ...medicines.filter((medicine) => medicine.stop)]
  return (
    <Panel title="Medicines">
      {inOrder.length === 0 && <Typography color="textSecondary">No medicines ordered for this stay. A doctor orders them on a round.</Typography>}
      {inOrder.map((medicine) => (
        <Medicine key={medicine.id} medicine={medicine} {...actions} />
      ))}
    </Panel>
  )
}

export default MedicineChart
