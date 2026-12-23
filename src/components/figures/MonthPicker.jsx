import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import ChevronLeftOutlined from '@mui/icons-material/ChevronLeftOutlined'
import ChevronRightOutlined from '@mui/icons-material/ChevronRightOutlined'
import { MONTH_NAMES, inOtherCalendar, monthOfDay, moveMonth, readMonth, writeMonth } from '../../helper/figuresMonth.js'

const YEARS_BACK = 15

/** One month of the Nepali or the international calendar, up to this one. `month` is like "2083-09". */
function MonthPicker({ calendar, month, today, onChange }) {
  const now = monthOfDay(today, calendar)
  const thisYear = readMonth(now).year
  const own = readMonth(month)
  const years = [...new Set([...Array.from({ length: YEARS_BACK }, (_, back) => thisYear - back), own.year])].sort((a, b) => b - a)
  const show = (next) => onChange({ calendar, month: next > now ? now : next })
  const step = (count, label, icon, isOff) => (
    <Button variant="outlined" color="inherit" onClick={() => show(moveMonth(month, count))} disabled={isOff} aria-label={label} sx={{ minWidth: 44, px: 1 }}>{icon}</Button>
  )

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 1, rowGap: 1.75 }}>
      <ToggleButtonGroup exclusive size="small" value={calendar} onChange={(event, next) => next && onChange({ calendar: next, month: inOtherCalendar(month, calendar, today) })} aria-label="Calendar" sx={{ mr: { sm: 1 } }}>
        <ToggleButton value="BS" sx={{ px: 1.5 }}>Nepali months</ToggleButton>
        <ToggleButton value="AD" sx={{ px: 1.5 }}>International</ToggleButton>
      </ToggleButtonGroup>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {step(-1, 'The month before', <ChevronLeftOutlined />)}
        <TextField select size="small" label="Month" value={own.month} onChange={(event) => show(writeMonth(own.year, event.target.value))} sx={{ minWidth: 118 }}>
          {MONTH_NAMES[calendar].map((name, index) => <MenuItem key={name} value={index + 1} disabled={writeMonth(own.year, index + 1) > now}>{name}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Year" value={own.year} onChange={(event) => show(writeMonth(event.target.value, own.month))} sx={{ minWidth: 88 }}>
          {years.map((year) => <MenuItem key={year} value={year}>{year}</MenuItem>)}
        </TextField>
        {step(1, 'The month after', <ChevronRightOutlined />, month >= now)}
      </Box>
      {month !== now && <Button onClick={() => show(now)}>This month</Button>}
    </Box>
  )
}

export default MonthPicker
