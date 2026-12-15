import { useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import PageLoader from '../../components/common/PageLoader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import AdmissionPanel from '../../components/visit/AdmissionPanel.jsx'
import AllergiesPanel from '../../components/visit/AllergiesPanel.jsx'
import ConsultationForm from '../../components/visit/ConsultationForm.jsx'
import FinishedVisit from '../../components/visit/FinishedVisit.jsx'
import LabPanel from '../../components/visit/LabPanel.jsx'
import HistoryPanel from '../../components/visit/HistoryPanel.jsx'
import PrescriptionSheet from '../../components/visit/PrescriptionSheet.jsx'
import VitalsPanel from '../../components/visit/VitalsPanel.jsx'
import { APPOINTMENT_STATUS, GENDER_LABELS } from '../../constants/booking.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useAddAllergy, useAskForBed, useCancelFromVisit, useOrderFromVisit, useRecordVitals, useRemoveAllergy, useVisit } from '../../hooks/useVisit.js'
import { ageFrom } from '../../utils/hospitalTime.js'

/** One visit. A nurse takes readings and allergies here; the doctor sees everything and writes the rest. */
function VisitPage() {
  const { appointmentId } = useParams()
  const { can } = useAuth()
  const { data: visit, isPending, error } = useVisit(appointmentId)
  const record = useRecordVitals()
  const allergyChanges = { add: useAddAllergy(), none: useAddAllergy(), remove: useRemoveAllergy() }
  const labChanges = { order: useOrderFromVisit(), cancel: useCancelFromVisit() }
  const askForBed = useAskForBed()

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { appointment, vitals, allergies, allergiesChecked, consultation, history, historyTotal, labOrders, admission, hospital } = visit
  const { patient } = appointment
  const age = ageFrom(patient.dateOfBirth)
  const isDoctor = can('consultation:write')
  const hasArrived = appointment.status !== 'BOOKED'
  const isFinished = Boolean(consultation?.finishedAt)

  return (
    <>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', mb: 0.5 }}>
          <Typography variant="h1" sx={{ fontSize: { xs: '2.2rem', md: '2.75rem' } }}>
            {patient.name}
          </Typography>
          <StatusChip status={appointment.status} meta={APPOINTMENT_STATUS} />
        </Box>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          {[
            age === null ? null : `${age} years`,
            GENDER_LABELS[patient.gender],
            `Patient no. ${patient.patientNo}`,
            appointment.tokenNo && `Token ${appointment.tokenNo}`,
            appointment.doctor.name,
            appointment.reason,
          ]
            .filter(Boolean)
            .join(' · ')}
        </Typography>

        {!hasArrived && <Alert severity="info" sx={{ mb: 2.5 }}>The patient has not been checked in yet. Readings and notes can be written once they arrive.</Alert>}

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: isDoctor ? 'minmax(0, 1fr) 320px' : 'minmax(0, 480px)' }, gap: 2.5, alignItems: 'start' }}>
          {isDoctor && hasArrived && (isFinished ? <FinishedVisit visit={visit} /> : <ConsultationForm visit={visit} />)}
          <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5, order: { xs: -1, md: 0 } }}>
            <AllergiesPanel id={appointment.id} allergies={allergies} checked={allergiesChecked} canEdit={hasArrived} {...allergyChanges} />
            <VitalsPanel id={appointment.id} vitals={vitals} canRecord={appointment.status === 'CHECKED_IN'} record={record} />
            {isDoctor && (
              <LabPanel id={appointment.id} orders={labOrders} canOrder={hasArrived} belongsHere={(order) => order.appointmentId === appointment.id} here="This visit" {...labChanges} />
            )}
            {isDoctor && <AdmissionPanel id={appointment.id} admission={admission} canAsk={hasArrived} ask={askForBed} />}
            {isDoctor && <HistoryPanel history={history} total={historyTotal} />}
          </Box>
        </Box>
      </Box>
      {isFinished && <PrescriptionSheet hospital={hospital} patient={patient} doctor={appointment.doctor} consultation={consultation} />}
    </>
  )
}

export default VisitPage
