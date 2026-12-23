import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CampaignOutlined from '@mui/icons-material/CampaignOutlined'
import PageLoader from '../../components/common/PageLoader.jsx'
import PatientPhoto from '../../components/common/PatientPhoto.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import RecordAlerts from '../../components/record/RecordAlerts.jsx'
import AdmissionPanel from '../../components/visit/AdmissionPanel.jsx'
import AllergiesPanel from '../../components/visit/AllergiesPanel.jsx'
import ConsultationForm from '../../components/visit/ConsultationForm.jsx'
import FinishedVisit from '../../components/visit/FinishedVisit.jsx'
import ImagingPanel from '../../components/visit/ImagingPanel.jsx'
import LabPanel from '../../components/visit/LabPanel.jsx'
import HistoryPanel from '../../components/visit/HistoryPanel.jsx'
import PrescriptionSheet from '../../components/visit/PrescriptionSheet.jsx'
import VitalsPanel from '../../components/visit/VitalsPanel.jsx'
import { APPOINTMENT_STATUS } from '../../constants/booking.js'
import { emergencyPath } from '../../constants/routes.js'
import { sayWeek } from '../../constants/maternity.js'
import { patientFacts } from '../../helper/patient.js'
import { useAppointmentAction } from '../../hooks/useAppointments.js'
import { useAuth } from '../../hooks/useAuth.js'
import {
  useAddAllergy,
  useAskForBed,
  useCancelFromVisit,
  useCancelImagingFromVisit,
  useOrderFromVisit,
  useOrderImagingFromVisit,
  useRecordVitals,
  useRemoveAllergy,
  useVisit,
} from '../../hooks/useVisit.js'
import { formatTime } from '../../utils/hospitalTime.js'

/** One visit. A nurse takes readings and allergies here; the doctor sees everything and writes the rest. */
function VisitPage() {
  const { appointmentId } = useParams()
  const { can } = useAuth()
  const { data: visit, isPending, error } = useVisit(appointmentId)
  const record = useRecordVitals()
  const allergyChanges = { add: useAddAllergy(), none: useAddAllergy(), remove: useRemoveAllergy() }
  const labChanges = { order: useOrderFromVisit(), cancel: useCancelFromVisit() }
  const imagingChanges = { order: useOrderImagingFromVisit(), cancel: useCancelImagingFromVisit() }
  const askForBed = useAskForBed()
  const call = useAppointmentAction()

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { appointment, alerts, vitals, allergies, allergiesChecked, consultation, history, historyTotal, labOrders, imagingOrders, admission, hospital, pregnancy } = visit
  const { patient } = appointment
  const isDoctor = can('consultation:write')
  const hasArrived = appointment.status !== 'BOOKED'
  const calledAt = call.data?.appointment.calledAt ?? appointment.calledAt
  const isFinished = Boolean(consultation?.finishedAt)

  return (
    <>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <RecordHeader
          photo={<PatientPhoto patient={patient} size={72} />}
          name={patient.name}
          status={<StatusChip status={appointment.status} meta={APPOINTMENT_STATUS} />}
          facts={[['Token', appointment.tokenNo], ...patientFacts(patient), ['Pregnant', pregnancy && (sayWeek(pregnancy.week) ?? 'Yes, dates unknown')], ['Doctor', appointment.doctor.name], ['Reason', appointment.reason], calledAt && ['Called', formatTime(calledAt)]]}
          action={
            appointment.emergencyId ? (
              can('emergency:view') && <Button variant="outlined" component={RouterLink} to={emergencyPath(appointment.emergencyId)}>Emergency visit</Button>
            ) : isDoctor &&
            appointment.status === 'CHECKED_IN' && (
              <Button variant="outlined" startIcon={<CampaignOutlined />} loading={call.isPending} onClick={() => call.mutate({ id: appointment.id, action: 'call' })}>
                {calledAt ? 'Call again' : 'Call patient'}
              </Button>
            )
          }
        />
        <RecordAlerts patient={patient} alerts={alerts} />
        {call.isError && <Alert severity="error" sx={{ mb: 2.5 }} onClose={call.reset}>{call.error.message}</Alert>}

        {!hasArrived && <Alert severity="info" sx={{ mb: 2.5 }}>The patient has not been checked in yet. Readings and notes can be written once they arrive.</Alert>}

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: isDoctor ? 'minmax(0, 1fr) 360px' : 'minmax(0, 1fr)' }, gap: 2.5, alignItems: 'start' }}>
          {isDoctor && hasArrived && (isFinished ? <FinishedVisit visit={visit} /> : <ConsultationForm visit={visit} />)}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: isDoctor ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))' }, gap: 2.5, alignItems: 'start', order: { xs: -1, md: 0 } }}>
            <AllergiesPanel id={appointment.id} allergies={allergies} checked={allergiesChecked} canEdit={hasArrived} {...allergyChanges} />
            <VitalsPanel id={appointment.id} vitals={vitals} canRecord={appointment.status === 'CHECKED_IN'} record={record} />
            {isDoctor && (
              <LabPanel id={appointment.id} orders={labOrders} canOrder={hasArrived} belongsHere={(order) => order.appointmentId === appointment.id} here="This visit" {...labChanges} />
            )}
            {isDoctor && (
              <ImagingPanel id={appointment.id} orders={imagingOrders} canOrder={hasArrived} belongsHere={(order) => order.appointmentId === appointment.id} here="This visit" {...imagingChanges} />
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
