import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { WeekStrip, WeekTimes } from '../../WeekStrip.jsx'
import { tokens } from '../../../../theme/tokens.js'

function BoardDoctor({ doctor: { name, specialty, qualification, department, hours } }) {
  return (
    <Box component="li" sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pt: 2, borderTop: `2px solid ${tokens.ink}` }}>
      <Box>
        <Typography variant="h3">{name}</Typography>
        {qualification && <Typography variant="body2" color="textSecondary">{qualification}</Typography>}
        <Typography variant="body2" sx={{ mt: 0.5 }}>{[...new Set([specialty, department].filter(Boolean))].join(', ')}</Typography>
      </Box>
      {hours.length > 0 && <WeekStrip hours={hours} />}
      <WeekTimes hours={hours} />
    </Box>
  )
}

export default BoardDoctor
