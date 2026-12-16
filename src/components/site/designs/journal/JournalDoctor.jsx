import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { WeekTimes } from '../../WeekStrip.jsx'
import { tokens } from '../../../../theme/tokens.js'

/** An entry in the register: who, for what, and when. */
function JournalDoctor({ doctor: { name, specialty, qualification, department, hours } }) {
  return (
    <Box component="li" sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 1.2fr)' }, columnGap: 4, rowGap: 0.75, alignItems: 'baseline', py: 2.25, borderBottom: `1px solid ${tokens.line}` }}>
      <Box>
        <Typography variant="h3" sx={{ fontSize: '1.5rem' }}>{name}</Typography>
        {qualification && <Typography variant="body2" color="textSecondary">{qualification}</Typography>}
      </Box>
      <Typography>{[...new Set([specialty, department].filter(Boolean))].join(', ')}</Typography>
      <WeekTimes hours={hours} />
    </Box>
  )
}

export default JournalDoctor
