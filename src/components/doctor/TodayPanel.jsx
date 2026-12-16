import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import EntryList from '../record/EntryList.jsx'
import { APPOINTMENT_STATUS } from '../../constants/booking.js'
import { appointmentPath, doctorAppointmentsPath } from '../../constants/routes.js'
import { useAppointments } from '../../hooks/useAppointments.js'
import { formatTime, hospitalDay } from '../../utils/hospitalTime.js'

/** Who comes to this doctor today, and how far the day is. */
function TodayPanel({ doctorId }) {
  const { data, isPending, error } = useAppointments({ day: hospitalDay(), doctorId, page: 1 }, { live: true })
  const counts = data?.counts ?? {}
  const summary = Object.entries(APPOINTMENT_STATUS)
    .filter(([status]) => counts[status])
    .map(([status, { label }]) => `${counts[status]} ${label.toLowerCase()}`)
    .join(' · ')

  return (
    <Panel title="Appointments today" note={summary} action={<Button size="small" variant="outlined" component={RouterLink} to={doctorAppointmentsPath(doctorId)}>Open list</Button>}>
      {error && <Alert severity="error">{error.message}</Alert>}
      {isPending && <><Skeleton height={44} /><Skeleton height={44} /></>}
      {data && (
        <EntryList
          empty="None today."
          items={data.rows.map(({ id, patient, startsAt, isWalkIn, status, tokenNo }) => ({
            id,
            title: <Link component={RouterLink} to={appointmentPath(id)}>{patient.name}</Link>,
            chip: <StatusChip status={status} meta={APPOINTMENT_STATUS} />,
            by: [isWalkIn ? 'Walk-in' : formatTime(startsAt), tokenNo && `Token ${tokenNo}`, `Patient no. ${patient.patientNo}`].filter(Boolean).join(' · '),
          }))}
        />
      )}
      {data && data.total > data.rows.length && <Typography variant="body2" color="textSecondary" sx={{ mt: 1.5 }}>The first {data.rows.length} of {data.total}. The list has them all.</Typography>}
    </Panel>
  )
}

export default TodayPanel
