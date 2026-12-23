import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import DateField from '../../form/DateField.jsx'
import { hospitalDay, ownMonthOf } from '../../utils/hospitalTime.js'

/** From one day to another, both included, with the usual periods at hand. */
function PeriodPicker({ from, to, onChange }) {
  const today = hospitalDay()
  const usual = [
    ['Today', { from: today, to: today }],
    ['This month', { from: ownMonthOf(today).from, to: today }],
    ['Last month', ownMonthOf(today, 1)],
  ]
  const day = (label, value, name) => (
    // Half a date, while it is being typed, is empty.
    <DateField size="small" label={label} value={value} onChange={(day) => day && onChange({ from, to, [name]: day })} />
  )
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'baseline' }}>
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
