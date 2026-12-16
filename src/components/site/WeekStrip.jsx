import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { WEEKDAYS } from '../../constants/booking.js'
import { weekdayToday } from '../../helper/doctor.js'
import { describeWeek } from '../../helper/site.js'
import { tokens } from '../../theme/tokens.js'

/** Seven days from Sunday, filled where the doctor works, today's with a ring. The times (WeekTimes) say the same in words. */
export function WeekStrip({ hours, sx }) {
  const today = weekdayToday()
  return (
    <Box aria-hidden sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', maxWidth: 260 }}>
      {WEEKDAYS.map((name, weekday) => {
        const works = hours.some((row) => row.weekday === weekday)
        return (
          <Box
            key={name}
            sx={{
              py: 0.4,
              borderRadius: '5px',
              textAlign: 'center',
              fontSize: '0.78rem',
              fontWeight: 600,
              bgcolor: works ? 'primary.main' : tokens.lineSoft,
              color: works ? tokens.onWard : tokens.slate,
              ...(weekday === today && { outline: `2px solid ${tokens.accent}`, outlineOffset: 1 }),
              ...sx,
            }}
          >
            {name.slice(0, 2)}
          </Box>
        )
      })}
    </Box>
  )
}

/** "Sun – Fri 9:00 AM – 1:00 PM" */
export function WeekTimes({ hours, sx }) {
  if (hours.length === 0) return <Typography variant="body2" color="textSecondary" sx={sx}>Ask us when they see patients.</Typography>
  return (
    <Box sx={sx}>
      {describeWeek(hours).map(({ days, times }) => <Typography key={days} variant="body2"><b>{days}</b> {times.join(', ')}</Typography>)}
    </Box>
  )
}
