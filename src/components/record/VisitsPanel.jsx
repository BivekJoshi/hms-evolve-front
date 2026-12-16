import { Link as RouterLink } from 'react-router'
import Link from '@mui/material/Link'
import EntryList from './EntryList.jsx'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { APPOINTMENT_STATUS } from '../../constants/booking.js'
import { appointmentAddress } from '../../helper/patient.js'
import { useAuth } from '../../hooks/useAuth.js'
import { formatPastMoment } from '../../utils/hospitalTime.js'

/** Appointments this person may open, the latest first. `action` sits beside the title. */
function VisitsPanel({ appointments, action }) {
  const { can } = useAuth()
  return (
    <Panel title="Appointments" action={action}>
      <EntryList
        empty="None yet."
        items={appointments.map((appointment) => ({
          id: appointment.id,
          title: <Link component={RouterLink} to={appointmentAddress(can, appointment)} sx={{ fontWeight: 600 }}>{formatPastMoment(appointment.startsAt)}</Link>,
          chip: <StatusChip status={appointment.status} meta={APPOINTMENT_STATUS} />,
          by: [appointment.doctor, appointment.specialty].filter(Boolean).join(', '),
        }))}
      />
    </Panel>
  )
}

export default VisitsPanel
