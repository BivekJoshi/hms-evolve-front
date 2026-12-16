import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import Typography from '@mui/material/Typography'
import { useSlots } from '../../hooks/useDoctors.js'
import { formatTime, hospitalDay } from '../../utils/hospitalTime.js'

/** Choose a day, then one of the doctor's free times on it. `value` is the chosen start. */
function SlotPicker({ doctorId, day, onDayChange, value, onChange }) {
  const { data: slots, isFetching, error } = useSlots({ doctorId, day })

  return (
    <Box>
      <TextField
        type="date"
        label="Day"
        value={day}
        onChange={(event) => onDayChange(event.target.value)}
        slotProps={{ htmlInput: { min: hospitalDay() }, inputLabel: { shrink: true } }}
        sx={{ width: 200, mb: 2 }}
      />
      {error && <Alert severity="error">{error.message}</Alert>}
      {!slots && isFetching && <CircularProgress size={24} aria-label="Loading free times" sx={{ display: 'block' }} />}
      {slots?.length === 0 && (
        <Typography color="textSecondary">
          No free times on this day. Try another day, or another doctor.
        </Typography>
      )}
      {slots?.length > 0 && (
        <Box role="group" aria-label="Free times" sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(92px, 1fr))', gap: 1 }}>
          {slots.map((slot) => (
            <ToggleButton
              key={slot.startsAt}
              value={slot.startsAt}
              selected={slot.startsAt === value}
              onChange={() => onChange(slot.startsAt)}
              color="primary"
              size="small"
              sx={{ textTransform: 'none' }}
            >
              {formatTime(slot.startsAt)}
            </ToggleButton>
          ))}
        </Box>
      )}
    </Box>
  )
}

export default SlotPicker
