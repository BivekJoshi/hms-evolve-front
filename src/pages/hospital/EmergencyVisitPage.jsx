import { useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import ActionRow from '../../components/common/ActionRow.jsx'
import Columns from '../../components/common/Columns.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import PatientPhoto from '../../components/common/PatientPhoto.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import AccountPanel from '../../components/emergency/AccountPanel.jsx'
import EmergencyMarks from '../../components/emergency/EmergencyMarks.jsx'
import IdentifyDialog from '../../components/emergency/IdentifyDialog.jsx'
import PriorityMark from '../../components/emergency/PriorityMark.jsx'
import TriagePanel from '../../components/emergency/TriagePanel.jsx'
import EntryList from '../../components/record/EntryList.jsx'
import { describeBed } from '../../constants/admission.js'
import { CAME_BY, detailFields, detailPayload, OUTCOME_LABELS, OUTCOMES } from '../../constants/emergency.js'
import { admissionPath, appointmentPath, patientPath, tripPath, visitPath } from '../../constants/routes.js'
import { canOpenStay, describePerson, minutesSince, sayOverdue } from '../../helper/emergency.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useChangeEmergency, useEmergency, useNow, useTakePatient } from '../../hooks/useEmergency.js'
import { useEmergencyForms } from '../../hooks/useEmergencyForms.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { formatMinutes } from '../../utils/format.js'
import { formatMoment } from '../../utils/hospitalTime.js'

/** For a doctor: the patient is theirs from then on. */
function TakeButton({ visit }) {
  const take = useTakePatient()
  const { id, doctor } = visit
  return (
    <>
      {take.isError && <Alert severity="error">{take.error.message}</Alert>}
      <Button variant="contained" size="large" loading={take.isPending} onClick={() => take.mutate({ id, fromDoctorId: doctor?.id ?? null })}>
        {doctor ? `Take over from ${doctor.name}` : 'Take this patient'}
      </Button>
    </>
  )
}

/** What comes next for a patient who is here, by who is looking. */
function NextSteps({ visit, onEnd, now }) {
  const { can, user } = useAuth()
  const { doctor, patient, appointmentId, notesFinished } = visit
  const isDoctor = can('consultation:write')
  const isMine = doctor?.id === user.id
  const overdue = sayOverdue(visit, now)
  const canEnd = isDoctor ? isMine || !doctor || patient.diedAt : can('emergency:arrive') && !visit.notesFinished

  return (
    <Panel title="What comes next">
      <ActionRow>
        {overdue && <Alert severity="error">No doctor yet. {overdue}.</Alert>}
        {!doctor && !overdue && <Typography>Waiting for a doctor.</Typography>}
        {doctor && !isMine && <Typography>With {doctor.name}.</Typography>}
        {isMine && !patient.diedAt && <Typography>{notesFinished ? 'Your notes are finished. Say how it ended.' : 'Write your notes, prescribe and order tests on the visit. Tests are done before they are paid.'}</Typography>}
        {patient.diedAt && isDoctor && <Typography>This patient has died. Close the emergency visit with that.</Typography>}
        {isDoctor && !isMine && !patient.diedAt && <TakeButton visit={visit} />}
        {appointmentId && can('vitals:record') && (isMine || !isDoctor) && (
          <Button variant={isMine && !notesFinished ? 'contained' : 'outlined'} size="large" component={RouterLink} to={visitPath(appointmentId)}>{isDoctor ? 'Open notes and orders' : 'Open visit'}</Button>
        )}
        {canEnd && <Button variant={isMine && (notesFinished || patient.diedAt) ? 'contained' : 'outlined'} color={isDoctor ? 'primary' : 'inherit'} size="large" onClick={() => onEnd(visit)}>{isDoctor ? 'How it ended' : 'They left without being seen'}</Button>}
      </ActionRow>
    </Panel>
  )
}

/** An end can be taken back for a day, as the backend has it. When the bed was cancelled, later too. */
const TAKE_BACK_MINUTES = 24 * 60

/** How it ended, and what is still open after it. */
function EndPanel({ visit, onTakeBack, now }) {
  const { can, user } = useAuth()
  const { outcome, endNote, endedAt, endedBy, admission, notesFinished, appointmentId, isStillThere, gotNoBed, doctor, patient } = visit
  const isDoctor = can('consultation:write')
  const isMine = doctor?.id === user.id
  const canTakeBack = (isDoctor || (outcome === 'LEFT_UNSEEN' && can('emergency:arrive'))) && (isStillThere || gotNoBed || minutesSince(endedAt, now) < TAKE_BACK_MINUTES)
  return (
    <Panel title="How it ended">
      <ActionRow>
        <Typography><strong>{OUTCOME_LABELS[outcome]}</strong>, {formatMoment(endedAt)}. {endedBy}</Typography>
        {endNote && <Typography>{endNote}</Typography>}
        {admission?.status === 'REQUESTED' && <Alert severity="warning">No bed yet. The front desk is finding one.</Alert>}
        {admission?.bedName && <Typography>In bed: {describeBed(admission)}</Typography>}
        {admission?.status === 'CANCELLED' && <Alert severity="warning">{patient.diedAt ? 'The bed was cancelled.' : 'The bed was cancelled. If the patient is still here, take this back and say how it ended.'}</Alert>}
        {isStillThere && doctor && !isMine && <Typography>With {doctor.name}.</Typography>}
        {isStillThere && isDoctor && !isMine && !patient.diedAt && <TakeButton visit={visit} />}
        {isMine && appointmentId && !notesFinished && <Alert severity="info">The notes of this visit are not finished yet.</Alert>}
        {admission && canOpenStay(can, admission) && <Button variant="contained" component={RouterLink} to={admissionPath(admission.id)}>Open stay</Button>}
        {appointmentId && can('vitals:record') && (isMine || !isDoctor) && <Button variant="outlined" component={RouterLink} to={visitPath(appointmentId)}>{isDoctor ? 'Open notes and orders' : 'Open visit'}</Button>}
        {canTakeBack && <Button color="inherit" onClick={() => onTakeBack(visit)}>This was a mistake</Button>}
      </ActionRow>
    </Panel>
  )
}

/** One visit to the emergency department. The front desk sees who came and the money, nurses and doctors the rest. */
function EmergencyVisitPage() {
  const { emergencyId } = useParams()
  const { can } = useAuth()
  const { data: visit, isPending, error } = useEmergency(emergencyId)
  const now = useNow()
  const [isIdentifying, setIsIdentifying] = useState(false)
  const { dialogs, lookAt, end, takeBack } = useEmergencyForms()
  const details = useFormDialog({ change: useChangeEmergency() })

  if (isPending) return <PageLoader />
  if (error && !visit) return <Alert severity="error">{error.message}</Alert>

  const { id, patient, triages, allergies, allergiesChecked, account, trip, doctors, takenBack, changes, endedAt, isStillThere, canOpenRecord } = visit
  const isMedical = can('vitals:record')
  const canWrite = can('emergency:arrive')
  const change = () => details.open('change', { title: 'Change the details', fields: detailFields(visit), initialValues: visit, toPayload: (values) => ({ id, ...detailPayload(visit, values) }), submitLabel: 'Save' })
  const endOf = (row) => end(row, can('consultation:write') ? undefined : { title: `${row.patient.name} left without being seen?`, initialValues: { outcome: 'LEFT_UNSEEN' } })

  const identified = ({ message, visit: { patient: known } }) => {
    setIsIdentifying(false)
    details.setNotice(known.id === patient.id ? message : `${message}. Print a new wristband: the number is another one now.`)
  }

  return (
    <>
      <RecordHeader
        photo={<PatientPhoto patient={patient} size={72} />}
        name={canOpenRecord ? <Link component={RouterLink} to={patientPath(patient.id)} color="inherit">{patient.name}</Link> : patient.name}
        status={
          <>
            {isMedical && <PriorityMark priority={visit.priority} withLabel />}
            {visit.outcome && <StatusChip status={visit.outcome} meta={OUTCOMES} />}
            <EmergencyMarks visit={visit} />
          </>
        }
        facts={[
          ['Patient no.', patient.patientNo],
          ['Gender and age', describePerson(visit)],
          ['Phone', patient.phone],
          ['Emergency no.', visit.emergencyNo],
          ['Came', formatMoment(visit.arrivedAt)],
          isStillThere ? ['Here for', formatMinutes(minutesSince(visit.arrivedAt, now))] : ['Left', formatMoment(endedAt)],
          isStillThere && endedAt && ['Bed asked for', formatMoment(endedAt)],
          ['Where', visit.place],
          ['Doctor', visit.doctor?.name],
        ]}
        action={patient.beganUnknown && canWrite && <Button variant={patient.isUnknown ? 'contained' : 'outlined'} onClick={() => setIsIdentifying(true)}>{patient.isUnknown ? 'We know who it is' : 'They have another record'}</Button>}
      />
      {allergies?.length > 0 && <Alert severity="error" sx={{ mb: 2.5 }}>Allergic to {allergies.map(({ substance, reaction }) => [substance, reaction && `(${reaction})`].filter(Boolean).join(' ')).join(', ')}</Alert>}
      {isMedical && allergies?.length === 0 && !allergiesChecked && isStillThere && <Alert severity="warning" sx={{ mb: 2.5 }} action={<Button color="inherit" size="small" component={RouterLink} to={patientPath(patient.id, 'allergies')}>Write them down</Button>}>Nobody has asked about allergies yet.</Alert>}
      <Columns
        side={
          <>
            {account && <AccountPanel visit={visit} />}
            <Panel title="Arrival" action={canWrite && <Button size="small" variant="outlined" onClick={change}>Change</Button>}>
              <EntryList
                items={[
                  { id: 'complaint', title: visit.complaint, lines: [visit.broughtBy && `Came with them: ${visit.broughtBy}`], by: CAME_BY[visit.cameBy] },
                  ...(visit.isPoliceCase ? [{ id: 'police', title: 'May be a police case', by: visit.policeNo ? `Police number ${visit.policeNo}` : 'No police number yet' }] : []),
                  ...(trip ? [{ id: 'trip', title: can('ambulance:view') ? <Link component={RouterLink} to={tripPath(trip.id)}>Ambulance {trip.ambulance?.plateNo}</Link> : `Ambulance ${trip.ambulance?.plateNo}`, by: [trip.driverName, `from ${trip.pickUp}`].filter(Boolean).join(', ') }] : []),
                  { id: 'written', title: 'Written down', by: `${visit.writtenBy}, ${formatMoment(visit.writtenAt)}` },
                ]}
              />
            </Panel>
            {doctors.length > 0 && (
              <Panel title="Doctors">
                <EntryList items={doctors.map((doctor) => ({ id: doctor.id, title: doctor.name, by: `since ${formatMoment(doctor.startedAt)}` }))} />
              </Panel>
            )}
            {changes.length > 0 && (
              <Panel title="What stood there before">
                <EntryList
                  items={changes.map(({ id: changeId, isPoliceCase, policeNo, broughtBy, reason, changedBy, createdAt }) => ({
                    id: changeId,
                    title: isPoliceCase ? 'Police case' : 'Not a police case',
                    lines: [policeNo && `Police number ${policeNo}`, broughtBy && `Came with them: ${broughtBy}`, reason && `Changed because: ${reason}`],
                    by: `Until ${formatMoment(createdAt)}, changed by ${changedBy}`,
                  }))}
                />
              </Panel>
            )}
            {takenBack.length > 0 && (
              <Panel title="Taken back">
                <EntryList items={takenBack.map((item) => ({ id: item.id, isPast: true, title: OUTCOME_LABELS[item.outcome], lines: [item.undoReason], by: `${item.endedBy}, ${formatMoment(item.createdAt)}. Taken back by ${item.undoneBy}, ${formatMoment(item.undoneAt)}` }))} />
              </Panel>
            )}
          </>
        }
      >
        {endedAt ? <EndPanel visit={visit} onTakeBack={takeBack} now={now} /> : <NextSteps visit={visit} onEnd={endOf} now={now} />}
        {triages && <TriagePanel visit={visit} onTriage={lookAt} />}
        {!isMedical && visit.appointmentId && can('appointment:view') && <Button component={RouterLink} to={appointmentPath(visit.appointmentId)} sx={{ justifySelf: 'start' }}>Open the appointment</Button>}
      </Columns>
      <FormDialogs {...dialogs} />
      <FormDialogs {...details} />
      {isIdentifying && <IdentifyDialog visit={visit} onClose={() => setIsIdentifying(false)} onSaved={identified} />}
    </>
  )
}

export default EmergencyVisitPage
