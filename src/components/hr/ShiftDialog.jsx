import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { ROLE_LABELS } from '../../constants/roles.js'
import { useCalendar } from '../../hooks/useCalendar.js'
import { dayInMonth, formatPeriod, formatShortDay, formatWeekday } from '../../utils/hospitalTime.js'

/** Plan the same shift for some people on some days of the week on show. */
function ShiftDialog({ people, days, wards, initial, mutation, onClose, onSaved }) {
  const isNepali = useCalendar() === 'BS'
  const [chosen, setChosen] = useState(() => people.filter((person) => person.id === initial.personId))
  const [onDays, setOnDays] = useState(initial.day ? [initial.day] : [])
  const [values, setValues] = useState({ start: '07:00', end: '14:00', wardId: '', note: '' })
  const { start, end, wardId, note } = values
  const fields = [
    { name: 'start', label: 'Starts', type: 'time', required: true },
    { name: 'end', label: 'Ends', type: 'time', required: true, hint: end && start && end <= start ? 'On the next day' : undefined },
    { name: 'wardId', label: 'Ward', type: 'select', options: [{ value: '', label: 'None' }, ...wards.map((ward) => ({ value: String(ward.id), label: ward.name }))] },
    { name: 'note', label: 'Note' },
  ]

  const handleSubmit = (event) => {
    event.preventDefault()
    mutation.mutate({ staffIds: chosen.map((person) => person.id), days: onDays, start, end, wardId: Number(wardId) || null, note }, { onSuccess: onSaved })
  }

  return (
    <Dialog open onClose={mutation.isPending ? undefined : onClose} maxWidth="sm" fullWidth>
      <Box component="form" noValidate onSubmit={handleSubmit}>
        <DialogTitle>Add shifts</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1, display: 'grid', gap: 2.5 }}>
            <Autocomplete
              multiple
              disableCloseOnSelect
              options={people}
              value={chosen}
              onChange={(event, next) => setChosen(next)}
              getOptionLabel={(person) => person.name}
              getOptionKey={(person) => person.id}
              groupBy={(person) => ROLE_LABELS[person.role]}
              renderInput={(props) => <TextField {...props} label="Who" />}
            />
            <Box>
              <Typography id="shift-days" variant="body2" color="textSecondary" sx={{ mb: 0.75 }}>Days{isNepali && `, ${formatPeriod(days[0], days.at(-1))}`}</Typography>
              <ToggleButtonGroup size="small" value={onDays} onChange={(event, next) => setOnDays(next)} aria-labelledby="shift-days" sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
                {days.map((day) => (
                  <ToggleButton key={day} value={day} sx={{ flexDirection: 'column', px: 0.25, py: 0.75, lineHeight: 1.35 }}>
                    {formatWeekday(day)}
                    {/* The names of the Nepali months are too long for seven beside each other on a phone. */}
                    <Box component="span" sx={{ fontWeight: 400, fontSize: '0.75rem', whiteSpace: 'nowrap' }}>{isNepali ? dayInMonth(day) : formatShortDay(day)}</Box>
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>
            <FormFieldGrid fields={fields} values={values} onChange={(name, value) => setValues((current) => ({ ...current, [name]: value }))} disabled={mutation.isPending} />
          </Box>
          {mutation.isError && <Alert severity="error" sx={{ mt: 2 }}>{mutation.error.message}</Alert>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button color="inherit" onClick={onClose} disabled={mutation.isPending}>Cancel</Button>
          <Button type="submit" variant="contained" loading={mutation.isPending}>Add shifts</Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}

export default ShiftDialog
