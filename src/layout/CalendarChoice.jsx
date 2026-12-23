import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import { chooseCalendar } from '../helper/calendar.js'
import { useCalendar } from '../hooks/useCalendar.js'
import { formatPastDay } from '../utils/hospitalTime.js'

const CALENDARS = [
  { calendar: 'AD', label: 'English dates' },
  { calendar: 'BS', label: 'Nepali dates' },
]

/**
 * English or Nepali dates, as this person likes them on this computer, each with today as an
 * example. Every page is drawn again with them, so `mayLoseWork()` says whether to ask first.
 */
function CalendarChoice({ mayLoseWork }) {
  const calendar = useCalendar()
  const [asked, setAsked] = useState(null) // the calendar that waits for an answer

  const choose = (event, next) => {
    if (!next) return
    if (mayLoseWork()) setAsked(next)
    else chooseCalendar(next)
  }

  const change = () => {
    chooseCalendar(asked)
    setAsked(null)
  }

  return (
    <>
      <ToggleButtonGroup exclusive fullWidth size="small" value={calendar} onChange={choose} aria-label="Dates">
        {CALENDARS.map((own) => (
          <ToggleButton key={own.calendar} value={own.calendar} sx={{ flexDirection: 'column', px: 0.5, textTransform: 'none', lineHeight: 1.4 }}>
            {own.label}
            <Box component="span" sx={{ fontSize: '0.75rem', fontWeight: 400 }}>{formatPastDay(new Date(), own.calendar)}</Box>
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <Dialog open={Boolean(asked)} onClose={() => setAsked(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Change the dates now?</DialogTitle>
        <DialogContent>
          <DialogContentText>The page you are on starts again. What you typed there and have not saved will be lost.</DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button color="error" onClick={change}>
            Change
          </Button>
          <Button variant="contained" onClick={() => setAsked(null)}>
            Not now
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default CalendarChoice
