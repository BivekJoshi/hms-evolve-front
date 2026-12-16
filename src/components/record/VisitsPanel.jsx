import { Link as RouterLink } from 'react-router'
import Link from '@mui/material/Link'
import EntryList from './EntryList.jsx'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { ADMISSION_STATUS } from '../../constants/admission.js'
import { APPOINTMENT_STATUS } from '../../constants/booking.js'
import { admissionPath, appointmentPath, visitPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { formatPastDay, formatPastMoment } from '../../utils/hospitalTime.js'

const link = (to, text) => <Link component={RouterLink} to={to} sx={{ fontWeight: 600 }}>{text}</Link>

/** Appointments and stays this person may open, the latest first. */
function VisitsPanel({ appointments, stays }) {
  const { can } = useAuth()
  const opensVisit = (status) => can('vitals:record') && status !== 'CANCELLED' && status !== 'NO_SHOW'

  return (
    <>
      <Panel title="Appointments">
        <EntryList
          empty="None yet."
          items={appointments.map(({ id, startsAt, status, doctor, specialty }) => ({
            id,
            title: link(opensVisit(status) ? visitPath(id) : appointmentPath(id), formatPastMoment(startsAt)),
            chip: <StatusChip status={status} meta={APPOINTMENT_STATUS} />,
            by: [doctor, specialty].filter(Boolean).join(', '),
          }))}
        />
      </Panel>
      {stays.length > 0 && (
        <Panel title="Hospital stays">
          <EntryList
            items={stays.map((stay) => ({
              id: stay.id,
              title: link(admissionPath(stay.id), stay.admissionNo ? `Admission ${stay.admissionNo}` : 'Waiting for a bed'),
              chip: <StatusChip status={stay.status} meta={ADMISSION_STATUS} />,
              by: [stay.doctor, stay.admittedAt && `from ${formatPastDay(stay.admittedAt)}`, stay.dischargedAt && `to ${formatPastDay(stay.dischargedAt)}`].filter(Boolean).join(', '),
            }))}
          />
        </Panel>
      )}
    </>
  )
}

export default VisitsPanel
