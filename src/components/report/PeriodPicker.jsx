import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { hospitalDay, monthOf } from '../../utils/hospitalTime.js'

/** From one day to another, both included, with the usual periods at hand. */
function PeriodPicker({ from, to, onChange }) {
  const today = hospitalDay()
  const usual = [
    ['Today', { from: today, to: today }],
    ['This month', { from: monthOf(today).from, to: today }],
    ['Last month', monthOf(today, 1)],
  ]
  const day = (label, value, name) => (
    <TextField
      type="date"
      size="small"
      label={label}
      value={value}
      // Half a date, while it is being typed, is empty.
      onChange={(event) => event.target.value && onChange({ from, to, [name]: event.target.value })}
      slotProps={{ inputLabel: { shrink: true } }}
    />
  )
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
      {day('From', from, 'from')}
      {day('To', to, 'to')}
      {usual.map(([label, period]) => (
        <Button
          key={label}
          size="small"
          variant={period.from === from && period.to === to ? 'contained' : 'outlined'}
          color={period.from === from && period.to === to ? 'primary' : 'inherit'}
          onClick={() => onChange(period)}
        >
          {label}
        </Button>
      ))}
    </Box>
  )
}

export default PeriodPicker
