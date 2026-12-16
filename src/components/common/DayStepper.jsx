import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import ChevronLeftOutlined from '@mui/icons-material/ChevronLeftOutlined'
import ChevronRightOutlined from '@mui/icons-material/ChevronRightOutlined'
import { hospitalDay, moveDay } from '../../utils/hospitalTime.js'

/** Go through days, or weeks with `step={7}`. `children` are further buttons beside it. Not printed. */
function DayStepper({ day, onChange, step = 1, unit = 'day', children }) {
  const today = hospitalDay()
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 2.5, '@media print': { display: 'none' } }}>
      <Button variant="outlined" color="inherit" onClick={() => onChange(moveDay(day, -step))} aria-label={`The ${unit} before`} sx={{ minWidth: 44, px: 1 }}><ChevronLeftOutlined /></Button>
      <TextField type="date" size="small" label="Day" value={day} onChange={(event) => event.target.value && onChange(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
      <Button variant="outlined" color="inherit" onClick={() => onChange(moveDay(day, step))} aria-label={`The ${unit} after`} sx={{ minWidth: 44, px: 1 }}><ChevronRightOutlined /></Button>
      {day !== today && <Button onClick={() => onChange(today)}>{step === 1 ? 'Today' : 'This week'}</Button>}
      {children}
    </Box>
  )
}

export default DayStepper
