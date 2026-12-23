import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Panel from '../common/Panel.jsx'
import PriorityMark from './PriorityMark.jsx'
import EntryList from '../record/EntryList.jsx'
import { admissionPath, emergencyPath, tripPath } from '../../constants/routes.js'
import { canOpenStay, minutesSince } from '../../helper/emergency.js'
import { useAuth } from '../../hooks/useAuth.js'
import { formatMinutes } from '../../utils/format.js'
import { formatMoment } from '../../utils/hospitalTime.js'

/** Patients our own ambulances are bringing. */
export function ComingPanel({ coming, now, onArrived }) {
  const { can } = useAuth()
  return (
    <Panel title="On the way">
      <EntryList
        items={coming.map((trip) => ({
          id: trip.id,
          title: <Link component={RouterLink} to={tripPath(trip.id)}>{trip.patient?.name ?? trip.patientName ?? 'Not known who'}</Link>,
          lines: [trip.note, `From ${trip.pickUp}`],
          by: [trip.ambulance?.plateNo, trip.ambulance?.driverPhone, trip.reachedAt ? `reached the patient ${formatMinutes(minutesSince(trip.reachedAt, now))} ago` : `left ${formatMinutes(minutesSince(trip.leftAt, now))} ago`].filter(Boolean).join(', '),
          action: can('emergency:arrive') && <Button size="small" variant="outlined" onClick={() => onArrived(trip)}>Is here</Button>,
        }))}
      />
    </Panel>
  )
}

/** Patients who are to stay in the hospital and have no bed yet. */
export function WaitingForBedPanel({ visits }) {
  const { can } = useAuth()
  return (
    <Panel title="Waiting for a bed">
      <EntryList
        items={visits.map(({ id, patient, complaint, endedAt, admission, priority, place, doctor }) => ({
          id,
          title: (
            <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
              {can('vitals:record') && <PriorityMark priority={priority} />}
              <Link component={RouterLink} to={emergencyPath(id)}>{patient.name}</Link>
            </Box>
          ),
          lines: [complaint, [place, doctor?.name].filter(Boolean).join(', ')],
          by: `Asked for ${formatMoment(endedAt)}`,
          action: admission && canOpenStay(can, admission) && <Button size="small" variant="outlined" component={RouterLink} to={admissionPath(admission.id)}>Open stay</Button>,
        }))}
      />
    </Panel>
  )
}
