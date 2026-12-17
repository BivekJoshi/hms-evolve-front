import Box from '@mui/material/Box'
import StatusChip from '../common/StatusChip.jsx'
import { APPOINTMENT_MARKS, APPOINTMENT_STATUS } from '../../constants/booking.js'

/** Where an appointment stands, and whether the doctor is away then or the patient has died. `children` stand beside it. */
function AppointmentStatus({ appointment, children }) {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
      <StatusChip status={appointment.status} meta={APPOINTMENT_STATUS} />
      {appointment.doctorAway && <StatusChip status="DOCTOR_AWAY" meta={APPOINTMENT_MARKS} />}
      {appointment.patient.diedAt && <StatusChip status="DIED" meta={APPOINTMENT_MARKS} />}
      {children}
    </Box>
  )
}

export default AppointmentStatus
