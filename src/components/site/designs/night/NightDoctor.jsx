import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { WeekStrip, WeekTimes } from '../../WeekStrip.jsx'
import { tokens } from '../../../../theme/tokens.js'

function NightDoctor({ doctor: { name, specialty, qualification, department, hours } }) {
  return (
    <Box component="li" sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: 2.5, borderRadius: 5, bgcolor: tokens.surface }}>
      <Box>
        <Typography variant="h3">{name}</Typography>
        {qualification && <Typography variant="body2" color="textSecondary">{qualification}</Typography>}
      </Box>
      <Typography variant="body2" sx={{ color: 'primary.main', fontWeight: 600 }}>{[...new Set([specialty, department].filter(Boolean))].join(', ')}</Typography>
      <Box sx={{ display: 'grid', gap: 1.25, mt: 'auto' }}>
        {hours.length > 0 && <WeekStrip hours={hours} sx={{ borderRadius: '99px' }} />}
        <WeekTimes hours={hours} />
      </Box>
    </Box>
  )
}

export default NightDoctor
