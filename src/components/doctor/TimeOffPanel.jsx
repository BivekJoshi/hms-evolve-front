import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Panel from '../common/Panel.jsx'
import EntryList from '../record/EntryList.jsx'
import { TIME_OFF_FIELDS } from '../../constants/booking.js'
import { doctorAppointmentsPath } from '../../constants/routes.js'
import { describeTimeOff } from '../../helper/doctor.js'
import { formatDay, hospitalDay, toMoment } from '../../utils/hospitalTime.js'

/** The list of who is booked while the doctor is away. What ends at midnight doesn't reach into the next day. */
function bookedPath(doctorId, { startsAt, endsAt }) {
  const day = hospitalDay(startsAt)
  const toDay = hospitalDay(new Date(endsAt).getTime() - 1)
  return doctorAppointmentsPath(doctorId, { day, ...(toDay > day && { toDay }), status: 'BOOKED' })
}

/** When a doctor is away, whatever the weekly hours say. Approved leave shows here too, and is changed where leave is. */
function TimeOffPanel({ doctor, canEdit, dialogs }) {
  const booked = doctor.timeOff.reduce((sum, item) => sum + item.booked, 0)

  const add = () =>
    dialogs.open('addTimeOff', {
      title: 'Add time off',
      text: `Nobody can book ${doctor.name} during it. Appointments already booked stay, and you will see how many there are.`,
      fields: TIME_OFF_FIELDS,
      toPayload: (values) => ({ doctorId: doctor.id, reason: values.reason, startsAt: toMoment(values.startsAt), endsAt: toMoment(values.endsAt) }),
      submitLabel: 'Add time off',
    })
  const remove = (item) =>
    dialogs.open('removeTimeOff', {
      title: 'Remove this time off?',
      text: `${describeTimeOff(item)}. Patients can be booked then again.`,
      fields: [],
      toPayload: () => ({ doctorId: doctor.id, id: item.id }),
      submitLabel: 'Remove time off',
    })

  return (
    <Panel title="Time off" action={canEdit && <Button size="small" variant="outlined" onClick={add}>Add</Button>}>
      {booked > 0 && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {booked === 1 ? '1 patient is' : `${booked} patients are`} booked while {doctor.name} is away. Give them another time or another doctor.
        </Alert>
      )}
      <EntryList
        empty="None planned."
        items={doctor.timeOff.map((item) => ({
          id: item.id,
          title: describeTimeOff(item),
          by: [item.isLeave ? 'Approved leave' : item.reason, item.booked > 0 && `${item.booked} booked`].filter(Boolean).join(' · '),
          action: (
            <>
              {item.booked > 0 && <Button size="small" variant="outlined" component={RouterLink} to={bookedPath(doctor.id, item)} aria-label={`Who is booked from ${formatDay(item.startsAt)}`}>Who is booked</Button>}
              {canEdit && !item.isLeave && <Button size="small" color="inherit" onClick={() => remove(item)} aria-label={`Remove time off from ${formatDay(item.startsAt)}`}>Remove</Button>}
            </>
          ),
        }))}
      />
    </Panel>
  )
}

export default TimeOffPanel
