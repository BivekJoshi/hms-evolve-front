import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import { appointmentPath } from '../../constants/routes.js'
import { useAppointments } from '../../hooks/useAppointments.js'
import { formatDay, formatTime, hospitalDay, moveDay } from '../../utils/hospitalTime.js'

const describe = ({ status, tokenNo, startsAt, doctor }) =>
  status === 'CHECKED_IN' ? `waiting for ${doctor.name} now${tokenNo ? `, token ${tokenNo}` : ''}` : `${formatDay(startsAt)}, ${formatTime(startsAt)}, ${doctor.name}`

/** The visits a patient has already, before another one is booked: waiting today, or booked in the next three months. */
function KnownVisits({ patientId }) {
  const today = hospitalDay()
  const { data } = useAppointments({ patientId, day: today, toDay: moveDay(today, 90), pageSize: 50 })
  const open = (data?.rows ?? []).filter(({ status }) => status === 'BOOKED' || status === 'CHECKED_IN').reverse() // the next one first
  if (!open.length) return null
  return (
    <Alert severity="info" sx={{ mt: 1.5 }}>
      This patient already has {open.length === 1 ? 'a visit' : `${open.length} visits`}:
      <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
        {open.map((visit) => (
          <li key={visit.id}>
            <Link component={RouterLink} to={appointmentPath(visit.id)} color="inherit">{describe(visit)}</Link>
          </li>
        ))}
      </Box>
    </Alert>
  )
}

export default KnownVisits
