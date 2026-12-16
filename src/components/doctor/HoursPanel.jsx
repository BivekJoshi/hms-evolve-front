import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import WeeklyHours from '../booking/WeeklyHours.jsx'
import Panel from '../common/Panel.jsx'
import UnsavedGuard from '../common/UnsavedGuard.jsx'
import { WEEKDAYS } from '../../constants/booking.js'
import { weekdayToday } from '../../helper/doctor.js'
import { useUpdateDoctor } from '../../hooks/useDoctors.js'
import { tokens } from '../../theme/tokens.js'
import { formatClock } from '../../utils/hospitalTime.js'

function Week({ hours }) {
  const today = weekdayToday()
  return (
    <Box component="dl" sx={{ m: 0 }}>
      {WEEKDAYS.map((name, weekday) => {
        const day = hours.filter((row) => row.weekday === weekday)
        const isToday = weekday === today
        return (
          <Box key={name} sx={{ display: 'grid', gridTemplateColumns: '150px minmax(0, 1fr)', gap: 1.5, py: 1, '&:not(:first-of-type)': { borderTop: `1px solid ${tokens.lineSoft}` } }}>
            <Typography component="dt" sx={{ fontWeight: isToday ? 600 : 400 }}>{name}{isToday && ' (today)'}</Typography>
            <Typography component="dd" sx={{ m: 0, fontWeight: isToday ? 600 : 400, color: day.length ? undefined : 'text.secondary' }}>
              {day.map(({ start, end }) => `${formatClock(start)} – ${formatClock(end)}`).join(', ') || 'Not working'}
            </Typography>
          </Box>
        )
      })}
    </Box>
  )
}

/** When a doctor sees patients. An admin changes the week here, and it counts once saved. */
function HoursPanel({ doctor, canEdit, onSaved }) {
  const [draft, setDraft] = useState(null) // the week being changed
  const save = useUpdateDoctor()
  const isEditing = draft !== null
  const hasChanges = isEditing && JSON.stringify(draft) !== JSON.stringify(doctor.hours)

  const edit = () => {
    save.reset()
    setDraft(doctor.hours)
  }
  const change = (hours) => {
    save.reset()
    setDraft(hours)
  }
  const submit = (event) => {
    event.preventDefault()
    save.mutate({ id: doctor.id, hours: draft }, {
      onSuccess: () => {
        setDraft(null)
        onSaved('Weekly hours saved')
      },
    })
  }

  return (
    <Panel
      title="Weekly hours"
      note={isEditing ? 'Patients can be booked within these times. Appointments already booked stay as they are.' : undefined}
      action={canEdit && !isEditing && <Button size="small" variant="outlined" onClick={edit}>Change</Button>}
    >
      {!isEditing && doctor.hours.length === 0 && <Alert severity="warning" sx={{ mb: 1.5 }}>No hours set, so nobody can book this doctor.</Alert>}
      {!isEditing && <Week hours={doctor.hours} />}
      {isEditing && (
        <Box component="form" noValidate onSubmit={submit}>
          <WeeklyHours hours={draft} onChange={change} disabled={save.isPending} />
          <Box sx={{ pt: 2, borderTop: `1px solid ${tokens.line}` }}>
            {save.isError && <Alert severity="error" sx={{ mb: 2 }}>{save.error.message}</Alert>}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
              <Button color="inherit" onClick={() => setDraft(null)} disabled={save.isPending}>Cancel</Button>
              <Button type="submit" variant="contained" loading={save.isPending} disabled={!hasChanges}>Save hours</Button>
            </Box>
          </Box>
          <UnsavedGuard hasChanges={hasChanges} />
        </Box>
      )}
    </Panel>
  )
}

export default HoursPanel
