import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { WeekStrip, WeekTimes } from '../../WeekStrip.jsx'
import { initialsOf } from '../../../../helper/site.js'
import { tokens } from '../../../../theme/tokens.js'

function GardenDoctor({ doctor: { name, specialty, qualification, department, hours } }) {
  return (
    <Box component="li" sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: 3, borderRadius: '32px', bgcolor: tokens.surface }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box aria-hidden sx={{ flexShrink: 0, width: 60, height: 60, display: 'grid', placeItems: 'center', borderRadius: '50%', bgcolor: tokens.wardTint, color: 'primary.main', fontSize: '1.2rem', fontWeight: 700 }}>{initialsOf(name)}</Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h3">{name}</Typography>
          {qualification && <Typography variant="body2" color="textSecondary">{qualification}</Typography>}
        </Box>
      </Box>
      <Typography>{[...new Set([specialty, department].filter(Boolean))].join(', ')}</Typography>
      <Box sx={{ display: 'grid', gap: 1.25, mt: 'auto' }}>
        {hours.length > 0 && <WeekStrip hours={hours} sx={{ borderRadius: '99px' }} />}
        <WeekTimes hours={hours} />
      </Box>
    </Box>
  )
}

export default GardenDoctor
