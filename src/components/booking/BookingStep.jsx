import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

/** One question of a booking, with its number. `note` is a few words under it. */
function BookingStep({ number, title, note, children }) {
  return (
    <Box component="section">
      <Typography variant="h2" sx={{ fontSize: '1.125rem' }}>
        {number}. {title}
      </Typography>
      {note && <Typography variant="body2" color="textSecondary">{note}</Typography>}
      <Box sx={{ mt: 1.5 }}>{children}</Box>
    </Box>
  )
}

export default BookingStep
