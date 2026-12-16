import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import Typography from '@mui/material/Typography'
import ChevronLeftOutlined from '@mui/icons-material/ChevronLeftOutlined'
import ChevronRightOutlined from '@mui/icons-material/ChevronRightOutlined'
import EventBusyOutlined from '@mui/icons-material/EventBusyOutlined'
import { useSlots } from '../../hooks/useDoctors.js'
import { tokens } from '../../theme/tokens.js'
import { formatTime, hospitalDay, moveDay } from '../../utils/hospitalTime.js'

const FEW = 3

/** Each calls for something else: another day, another doctor, or a word with whoever keeps the hours. */
const NONE_FREE = {
  NO_HOURS: 'This doctor has no working hours on this day. Try another day, or another doctor.',
  OVER: "The doctor's hours on this day have passed. Try the next day.",
  AWAY: 'This doctor is away on this day. Choose another doctor, or another day.',
  FULL: 'Every time on this day is already booked. Try another day, or another doctor.',
}

const timeStyle = {
  minHeight: 42,
  borderRadius: 3,
  bgcolor: tokens.surface,
  color: tokens.ink,
  fontSize: '0.875rem',
  fontWeight: 600,
  textTransform: 'none',
  '&:hover': { borderColor: tokens.ward, bgcolor: tokens.surface },
  '&.Mui-selected, &.Mui-selected:hover': { bgcolor: tokens.ward, borderColor: tokens.ward, color: tokens.onWard },
  '&.Mui-disabled': { bgcolor: 'transparent', color: tokens.slate, borderColor: tokens.line, textDecoration: 'line-through' },
}

/** Choose a day, then one of the doctor's free times on it. Taken times are shown crossed out. `value` is the chosen start. */
function SlotPicker({ doctorId, day, onDayChange, value, onChange }) {
  const { data, isFetching, error } = useSlots({ doctorId, day })
  const today = hospitalDay()
  const free = data?.slots ?? []
  const times = [...free, ...(data?.taken ?? []).map((slot) => ({ ...slot, isTaken: true }))].sort((a, b) => a.startsAt.localeCompare(b.startsAt))

  return (
    <Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 0.5, rowGap: 1, mb: 2 }}>
        <IconButton onClick={() => onDayChange(moveDay(day, -1))} disabled={!day || day <= today} aria-label="The day before"><ChevronLeftOutlined /></IconButton>
        <TextField
          type="date"
          label="Day"
          value={day}
          onChange={(event) => onDayChange(event.target.value)}
          slotProps={{ htmlInput: { min: today }, inputLabel: { shrink: true } }}
          sx={{ width: 180 }}
        />
        <IconButton onClick={() => onDayChange(moveDay(day, 1))} disabled={!day} aria-label="The day after"><ChevronRightOutlined /></IconButton>
        {free.length > 0 && (
          <Typography variant="body2" role="status" sx={{ ml: 1, fontWeight: 600, color: free.length <= FEW ? tokens.amberInk : tokens.slate }}>
            {free.length === 1 ? '1 place left this day' : `${free.length} places left this day`}
          </Typography>
        )}
      </Box>
      {error && <Alert severity="error">{error.message}</Alert>}
      {!data && isFetching && <CircularProgress size={24} aria-label="Loading free times" sx={{ display: 'block' }} />}
      {data?.noneFree && (
        <Box role="status" sx={{ display: 'flex', gap: 1.25, p: 2, borderRadius: 3, bgcolor: tokens.lineSoft, color: tokens.slate }}>
          <EventBusyOutlined fontSize="small" aria-hidden />
          <Typography variant="body2">{NONE_FREE[data.noneFree]}</Typography>
        </Box>
      )}
      {free.length > 0 && (
        <Box role="group" aria-label="Times" sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))', gap: 1 }}>
          {times.map(({ startsAt, isTaken, isAway }) => (
            <ToggleButton
              key={startsAt}
              value={startsAt}
              disabled={isTaken}
              selected={startsAt === value}
              onChange={() => onChange(startsAt)}
              title={isTaken ? (isAway ? 'The doctor is away' : 'Already booked') : undefined}
              aria-label={isTaken ? `${formatTime(startsAt)}, ${isAway ? 'the doctor is away' : 'already booked'}` : undefined}
              sx={timeStyle}
            >
              {formatTime(startsAt)}
            </ToggleButton>
          ))}
        </Box>
      )}
    </Box>
  )
}

export default SlotPicker
