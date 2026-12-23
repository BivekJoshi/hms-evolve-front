import Typography from '@mui/material/Typography'
import QueuePanel from './QueuePanel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import PriorityMark from '../emergency/PriorityMark.jsx'
import { ADMISSION_STATUS, describeBed, statusOf } from '../../constants/admission.js'
import { COMPONENTS, URGENCY } from '../../constants/blood.js'
import { IMAGING_PROGRESS, IMAGING_STATUS } from '../../constants/imaging.js'
import { LAB_PROGRESS, LAB_STATUS } from '../../constants/lab.js'
import { admissionPath, appointmentPath, bloodRequestPath, emergencyPath, imagingOrderPath, labOrderPath, prescriptionPath, ROUTES, visitPath } from '../../constants/routes.js'
import { sayFollowUp } from '../../helper/followUp.js'
import { sayOverdue } from '../../helper/emergency.js'
import { useAdmissions } from '../../hooks/useAdmissions.js'
import { useWaitingPatients } from '../../hooks/useAppointments.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useBloodList } from '../../hooks/useBlood.js'
import { useEmergencyAtStart, useNow } from '../../hooks/useEmergency.js'
import { useImagingOrders } from '../../hooks/useImaging.js'
import { useLabOrders } from '../../hooks/useLab.js'
import { usePrescriptions } from '../../hooks/usePharmacy.js'
import { formatTime, hospitalDay } from '../../utils/hospitalTime.js'

/** Who is in the emergency department now. Not every hospital has one: nothing is shown while nobody is there. */
export function EmergencyQueue() {
  const { can } = useAuth()
  const now = useNow()
  const { data: board } = useEmergencyAtStart()
  const visits = board?.visits ?? []
  if (visits.length === 0) return null

  return (
    <QueuePanel
      title="In the emergency department"
      query={{ data: { rows: visits, total: visits.length } }}
      to={ROUTES.EMERGENCY}
      toRow={(visit) => {
        const overdue = sayOverdue(visit, now)
        return {
          to: emergencyPath(visit.id),
          before: can('vitals:record') && <PriorityMark priority={visit.priority} />,
          name: visit.patient.name,
          text: [visit.complaint, visit.place].filter(Boolean).join(' · '),
          end: overdue ? <Typography component="span" color="error" sx={{ fontSize: 'inherit', fontWeight: 700 }}>{overdue}</Typography> : (visit.doctor?.name ?? 'No doctor yet'),
        }
      }}
    />
  )
}

/** Blood that somebody waits for. A laboratory without a blood bank never sees this. */
export function BloodQueue() {
  const query = useBloodList('requests', { list: 'OPEN', page: 1 }, { live: true })
  if (!query.data?.total) return null

  return (
    <QueuePanel
      title="Blood asked for"
      query={query}
      to={ROUTES.BLOOD}
      toRow={(row) => ({
        to: bloodRequestPath(row.id),
        name: row.patient.name,
        text: [`${row.units} × ${COMPONENTS[row.component]}`, row.group.group].filter(Boolean).join(' · '),
        end: <StatusChip status={row.urgency} meta={URGENCY} />,
      })}
    />
  )
}

/** Patients who have checked in, in the order they will be called. */
export function WaitingPatients() {
  const { can } = useAuth()
  const query = useWaitingPatients()
  const isDoctor = can('consultation:write')
  const open = can('vitals:record') ? visitPath : appointmentPath

  return (
    <QueuePanel
      title="Waiting to be seen"
      query={query}
      to={`${ROUTES.APPOINTMENTS}?status=CHECKED_IN`}
      empty="Nobody is waiting. Patients appear here once they are checked in."
      toRow={(row) => ({
        to: open(row.id),
        mark: row.tokenNo ?? '—',
        name: row.patient.name,
        text: [!isDoctor && row.doctor.name, can('bill:create') && sayFollowUp(row), row.reason].filter(Boolean).join(' · ') || `Patient no. ${row.patient.patientNo}`,
        end: row.lab ? <StatusChip status={row.lab} meta={LAB_PROGRESS} /> : row.imaging ? <StatusChip status={row.imaging} meta={IMAGING_PROGRESS} /> : row.checkedInAt && `Since ${formatTime(row.checkedInAt)}`,
      })}
    />
  )
}

/** What the lab does next: samples to take, oldest first. */
export function LabQueue({ status, title, empty }) {
  const query = useLabOrders({ page: 1, status }, { live: true })
  return (
    <QueuePanel
      title={title}
      query={query}
      to={`${ROUTES.LAB}?status=${status}`}
      empty={empty}
      toRow={(row) => ({
        to: labOrderPath(row.id),
        name: row.patient.name,
        text: row.tests?.map((test) => test.name).join(', ') || `${row.testCount} tests`,
        end: row.isUrgent ? <StatusChip status="URGENT" meta={{ URGENT: { label: 'Urgent', color: 'error' } }} /> : <StatusChip status={row.status} meta={LAB_STATUS} />,
      })}
    />
  )
}

/** What radiology does next: pictures to take, then reports to write. */
export function ImagingQueue({ status, title, empty }) {
  const query = useImagingOrders({ page: 1, status }, { live: true })
  return (
    <QueuePanel
      title={title}
      query={query}
      to={`${ROUTES.IMAGING}?status=${status}`}
      empty={empty}
      toRow={(row) => ({
        to: imagingOrderPath(row.id),
        name: row.patient.name,
        text: row.studies.map((study) => study.name).join(', '),
        end: row.isUrgent ? <StatusChip status="URGENT" meta={{ URGENT: { label: 'Urgent', color: 'error' } }} /> : <StatusChip status={row.status} meta={IMAGING_STATUS} />,
      })}
    />
  )
}

/** Today's prescriptions nobody has filled yet. */
export function PrescriptionQueue() {
  const query = usePrescriptions({ page: 1, day: hospitalDay(), status: 'WAITING' }, { live: true })
  return (
    <QueuePanel
      title="Prescriptions to fill"
      query={query}
      to={ROUTES.PHARMACY}
      empty="Nothing to fill. Prescriptions appear here when a doctor finishes a visit."
      toRow={(row) => ({
        to: prescriptionPath(row.id),
        mark: row.medicineCount,
        name: row.patient.name,
        text: [row.doctor, row.stay && describeBed(row.stay)].filter(Boolean).join(' · '),
        end: `Since ${formatTime(row.finishedAt)}`,
      })}
    />
  )
}

/** Who is in the hospital, for people who work on the wards. */
export function Inpatients() {
  const query = useAdmissions({ page: 1, status: 'ADMITTED' })
  return (
    <QueuePanel
      title="In the hospital"
      query={query}
      to={ROUTES.ADMISSIONS}
      empty="Nobody is admitted."
      toRow={(row) => ({
        to: admissionPath(row.id),
        name: row.patient.name,
        text: row.bed ? describeBed(row.bed) : row.doctor.name,
        end: statusOf(row) === 'READY' && <StatusChip status="READY" meta={ADMISSION_STATUS} />,
      })}
    />
  )
}
