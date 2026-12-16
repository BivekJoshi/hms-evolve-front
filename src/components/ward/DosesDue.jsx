import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import RecordDose from './RecordDose.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { TIME_CRITICAL } from '../../constants/pharmacy.js'
import { DUE_STATES } from '../../constants/wardChart.js'
import { wardChartPath } from '../../constants/routes.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoment } from '../../utils/hospitalTime.js'

/** One dose. A list and not a table: at the bedside it is read on a phone, with the button in reach. */
function Dose({ dose, onRecord }) {
  return (
    <Box
      component="li"
      sx={{
        display: 'grid',
        alignItems: 'center',
        columnGap: 2,
        rowGap: 0.5,
        gridTemplateColumns: { xs: 'minmax(0, 1fr) auto', md: '210px minmax(0, 1fr) minmax(0, 1.2fr) auto' },
        px: { xs: 2, md: 2.5 },
        py: 1.5,
        '&:not(:first-of-type)': { borderTop: `1px solid ${tokens.line}` },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, gridColumn: { xs: '1 / -1', md: 'auto' } }}>
        <Typography sx={{ fontWeight: 700, color: dose.state === 'LATE' ? 'error.main' : 'text.primary' }}>{formatMoment(dose.dueAt)}</Typography>
        <StatusChip status={dose.state} meta={DUE_STATES} />
      </Box>
      <Box sx={{ minWidth: 0, gridColumn: { xs: '1 / -1', md: 'auto' } }}>
        <Link component={RouterLink} to={wardChartPath(dose.admissionId)} sx={{ fontWeight: 600 }}>{dose.patient.name}</Link>
        <Typography variant="body2" color="textSecondary">{[`${dose.wardName}, bed ${dose.bedName}`, dose.nurse?.name].filter(Boolean).join(' · ')}</Typography>
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 600 }}>{[dose.name, dose.dose].filter(Boolean).join(', ')}</Typography>
        {dose.isTimeCritical && <StatusChip status="YES" meta={TIME_CRITICAL} />}
        {dose.allergies.length > 0 && <Typography variant="body2" color="error">Allergic to {dose.allergies.join(', ')}</Typography>}
      </Box>
      <Button variant="contained" onClick={() => onRecord(dose)} aria-label={`Record ${dose.name} for ${dose.patient.name}`}>Record</Button>
    </Box>
  )
}

/** The medicine round: every dose due now or soon (helper/wardRound.js), in the order it is due. */
function DosesDue({ doses, onRecorded }) {
  const [giving, setGiving] = useState(null)
  return (
    <>
      <Paper variant="outlined" component="ul" sx={{ listStyle: 'none', m: 0, p: 0, borderColor: tokens.line }}>
        {doses.length === 0 && <Typography component="li" color="textSecondary" sx={{ p: 5, textAlign: 'center' }}>No medicine is due in the next two hours.</Typography>}
        {doses.map((dose) => <Dose key={dose.key} dose={dose} onRecord={setGiving} />)}
      </Paper>
      {giving && (
        <RecordDose
          admissionId={giving.admissionId}
          prescribedId={giving.id}
          patient={giving.patient}
          onClose={() => setGiving(null)}
          onSaved={({ message }) => {
            setGiving(null)
            onRecorded(message)
          }}
        />
      )}
    </>
  )
}

export default DosesDue
