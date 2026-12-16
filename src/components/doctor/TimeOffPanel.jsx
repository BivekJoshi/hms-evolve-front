import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Panel from '../common/Panel.jsx'
import EntryList from '../record/EntryList.jsx'
import { TIME_OFF_FIELDS } from '../../constants/booking.js'
import { doctorAppointmentsPath } from '../../constants/routes.js'
import { describeTimeOff } from '../../helper/doctor.js'
import { formatDay, hospitalDay, toMoment } from '../../utils/hospitalTime.js'

/** When a doctor is away, whatever the weekly hours say. Approved leave shows here too, and is changed where leave is. */
function TimeOffPanel({ doctor, canEdit, dialogs }) {
  const [affected, setAffected] = useState(0) // patients booked in what was just added

  const add = () =>
    dialogs.open('addTimeOff', {
      title: 'Add time off',
      text: `Nobody can book ${doctor.name} during it. Appointments already booked stay, and you will see how many there are.`,
      fields: TIME_OFF_FIELDS,
      toPayload: (values) => ({ doctorId: doctor.id, reason: values.reason, startsAt: toMoment(values.startsAt), endsAt: toMoment(values.endsAt) }),
      submitLabel: 'Add time off',
      onSaved: ({ bookedDuring }) => setAffected(bookedDuring),
    })
  const remove = (item) =>
    dialogs.open('removeTimeOff', {
      title: 'Remove this time off?',
      text: `${describeTimeOff(item)}. Patients can be booked then again.`,
      fields: [],
      toPayload: () => ({ doctorId: doctor.id, id: item.id }),
      submitLabel: 'Remove time off',
      onSaved: () => setAffected(0),
    })

  return (
    <Panel title="Time off" action={canEdit && <Button size="small" variant="outlined" onClick={add}>Add</Button>}>
      {affected > 0 && (
        <Alert severity="warning" sx={{ mb: 2 }} onClose={() => setAffected(0)}>
          {affected} booked {affected === 1 ? 'appointment falls' : 'appointments fall'} in this time off. Reschedule {affected === 1 ? 'it' : 'them'} from the list of that day.
        </Alert>
      )}
      <EntryList
        empty="None planned."
        items={doctor.timeOff.map((item) => ({
          id: item.id,
          title: describeTimeOff(item),
          by: item.isLeave ? 'Approved leave' : item.reason,
          action: (
            <>
              <Button size="small" color="inherit" component={RouterLink} to={doctorAppointmentsPath(doctor.id, hospitalDay(item.startsAt))} aria-label={`Appointments from ${formatDay(item.startsAt)}`}>Appointments</Button>
              {canEdit && !item.isLeave && <Button size="small" color="inherit" onClick={() => remove(item)} aria-label={`Remove time off from ${formatDay(item.startsAt)}`}>Remove</Button>}
            </>
          ),
        }))}
      />
    </Panel>
  )
}

export default TimeOffPanel
