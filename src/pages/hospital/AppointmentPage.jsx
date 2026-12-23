import { useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import CheckInPayment from '../../components/billing/CheckInPayment.jsx'
import PaymentDialog from '../../components/billing/PaymentDialog.jsx'
import AppointmentStatus from '../../components/booking/AppointmentStatus.jsx'
import ChangeDoctorDialog from '../../components/booking/ChangeDoctorDialog.jsx'
import Refusal from '../../components/booking/Refusal.jsx'
import RescheduleDialog from '../../components/booking/RescheduleDialog.jsx'
import Ticket from '../../components/booking/Ticket.jsx'
import ActionRow from '../../components/common/ActionRow.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import PatientPhoto from '../../components/common/PatientPhoto.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { ANYWAY } from '../../constants/booking.js'
import { billPath, emergencyPath, patientPath, ROUTES, visitPath } from '../../constants/routes.js'
import { canCheckIn } from '../../helper/booking.js'
import { sayFollowUp } from '../../helper/followUp.js'
import { patientFacts } from '../../helper/patient.js'
import { useAppointment, useAppointmentAction } from '../../hooks/useAppointments.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useCreateBill } from '../../hooks/useBilling.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay, formatTime, hasPassed, hospitalDay } from '../../utils/hospitalTime.js'

/** How an appointment ends without a doctor's notes. Each is asked about first. */
const ENDINGS = {
  'no-show': { title: "The patient didn't come?", text: 'Their time becomes free. They can still get another time, and what they paid counts for it.', submitLabel: "They didn't come" },
  complete: { title: 'Complete this visit?', text: "The patient leaves the doctor's queue. This can't be undone.", submitLabel: 'Complete visit' },
  cancel: {
    title: 'Cancel this appointment?',
    text: "The time becomes free for someone else. This can't be undone.",
    fields: [{ name: 'reason', label: 'Reason', full: true, hint: 'Optional' }],
    submitLabel: 'Cancel appointment',
  },
}

/** What the desk should know or do, by where the appointment stands. The first that fits. */
function adviceFor({ status, startsAt, patient, doctor, doctorAway, paidBill }, { isToday, isOver, mayRefund }) {
  if (patient.diedAt) return 'This patient has died.'
  if (status === 'BOOKED' && isOver) return `This appointment was on ${formatDay(startsAt)}. Give the patient another time, or write down that they didn't come.`
  if (doctorAway) return `${doctor.name} is away then. Give the patient another time or another doctor.`
  if (status === 'BOOKED' && !isToday) return `The patient can be checked in on ${formatDay(startsAt)}.`
  if (status === 'NO_SHOW' && isToday) return 'If the patient is here after all, check them in. They wait by token number.'
  if (status === 'NO_SHOW' && paidBill) return 'This visit was paid for. Give the patient another time, and the payment counts for it.'
  if (status === 'CANCELLED' && paidBill) return `This visit was paid for. ${mayRefund ? 'Open the receipt to refund it.' : 'An admin or accountant can refund it.'}`
  return null
}

/** What can be done next, by where the appointment stands and what this person may do. */
function Actions({ appointment }) {
  const { can } = useAuth()
  const [dialog, setDialog] = useState(null) // 'reschedule' | 'change-doctor' | 'pay' | 'pay-and-check-in' | one of ENDINGS | null
  const [notice, setNotice] = useState('')
  const action = useAppointmentAction()
  const end = useAppointmentAction()
  const pay = useCreateBill()
  const { id, status, paymentDue, amountDue, paidBill, followUp } = appointment

  const isBooked = status === 'BOOKED'
  const isWaiting = status === 'CHECKED_IN'
  const isToday = hospitalDay(appointment.startsAt) === hospitalDay()
  const hasStarted = hasPassed(appointment.startsAt)
  const isArriving = canCheckIn(appointment)
  const isOver = hospitalDay(appointment.startsAt) < hospitalDay()
  const isPayable = isBooked && paymentDue && !isOver && !appointment.patient.diedAt
  const advice = adviceFor(appointment, { isToday, isOver, mayRefund: can('bill:refund') })
  const ask = (name) => {
    end.reset()
    setDialog(name)
  }
  const close = () => setDialog(null)
  const closeWith = ({ message }) => {
    close()
    setNotice(message)
  }
  const checkIn = (anyway) => {
    setNotice('')
    action.mutate({ id, action: 'check-in', ...(anyway && { anyway }) }, { onSuccess: closeWith })
  }

  // Seen first, paid later, and ended on its own page.
  if (appointment.emergencyId) {
    return (
      <ActionRow>
        <Alert severity="info">This patient came to the emergency department. {paymentDue && `${formatMoney(amountDue)} for the doctor is not paid yet. `}Payments and how it ended are on the emergency visit.</Alert>
        {can('emergency:view') && <Button variant="contained" size="large" component={RouterLink} to={emergencyPath(appointment.emergencyId)}>Open emergency visit</Button>}
        {can('vitals:record') && status !== 'CANCELLED' && <Button variant="outlined" size="large" component={RouterLink} to={visitPath(id)}>Open notes</Button>}
        {paidBill && can('bill:view') && <Button variant="outlined" color="inherit" component={RouterLink} to={billPath(paidBill.id)}>Open receipt</Button>}
      </ActionRow>
    )
  }

  return (
    <ActionRow>
      {notice && <Alert severity="success">{notice}</Alert>}
      <Refusal mutation={action} labels={ANYWAY.CHECK_IN} onAnyway={checkIn} />
      {advice && <Alert severity={isBooked && !isToday && !appointment.doctorAway ? 'info' : 'warning'}>{advice}</Alert>}

      {isPayable && (
        <Alert severity="warning">
          {formatMoney(amountDue)} is not paid yet. Patients pay before they are checked in. {followUp && `${sayFollowUp(appointment)}.`}
        </Alert>
      )}
      {followUp?.fullFee && !paymentDue && isArriving && <Alert severity="info">{sayFollowUp(appointment)}.</Alert>}
      {paymentDue && isArriving && can('appointment:check-in') && can('bill:create') && (
        <Button variant="contained" size="large" onClick={() => setDialog('pay-and-check-in')}>
          Take payment and check in
        </Button>
      )}
      {isPayable && can('bill:create') && (
        <Button variant="outlined" color="inherit" size="large" onClick={() => setDialog('pay')}>
          Take payment only
        </Button>
      )}
      {isArriving && !paymentDue && can('appointment:check-in') && (
        <Button variant="contained" size="large" onClick={() => checkIn()} loading={action.isPending}>
          Check in and give token
        </Button>
      )}
      {isArriving && !paymentDue && followUp?.fullFee && can('appointment:check-in') && can('bill:create') && (
        <Button variant="outlined" color="inherit" size="large" onClick={() => setDialog('pay-and-check-in')}>
          Something new: charge the full fee
        </Button>
      )}
      {appointment.followUpOn && <Alert severity="info">The doctor asked to see this patient again on {formatDay(appointment.followUpOn)}.</Alert>}
      {appointment.lab === 'TO_PAY' && can('lab:view') && (
        <Alert
          severity="warning"
          action={
            <Button color="inherit" size="small" component={RouterLink} to={`${ROUTES.LAB}?status=UNPAID&search=${encodeURIComponent(appointment.patient.name)}`}>
              Open
            </Button>
          }
        >
          The doctor ordered lab tests that are not paid yet.
        </Alert>
      )}
      {appointment.imaging === 'TO_PAY' && can('imaging:view') && (
        <Alert
          severity="warning"
          action={
            <Button color="inherit" size="small" component={RouterLink} to={`${ROUTES.IMAGING}?status=UNPAID&search=${encodeURIComponent(appointment.patient.name)}`}>
              Open
            </Button>
          }
        >
          The doctor ordered X-rays or scans that are not paid yet.
        </Alert>
      )}
      {appointment.visitStarted && isWaiting && !can('consultation:write') && <Alert severity="info">The patient is with the doctor.</Alert>}
      {can('vitals:record') && status !== 'CANCELLED' && status !== 'NO_SHOW' && (
        <Button variant="contained" size="large" component={RouterLink} to={visitPath(id)}>
          Open visit
        </Button>
      )}
      {isWaiting && !appointment.visitStarted && !can('vitals:record') && can('appointment:complete') && (
        <Button variant="contained" size="large" onClick={() => ask('complete')}>
          Complete visit
        </Button>
      )}
      <Button variant="outlined" color="inherit" size="large" startIcon={<PrintOutlined />} onClick={() => window.print()}>
        Print ticket
      </Button>
      {paidBill && can('bill:view') && (
        <Button variant="outlined" color="inherit" component={RouterLink} to={billPath(paidBill.id)}>
          Open receipt
        </Button>
      )}
      {(isBooked || status === 'NO_SHOW') && !appointment.patient.diedAt && can('appointment:book') && (
        <Button variant="outlined" color="inherit" onClick={() => setDialog('reschedule')}>
          Reschedule
        </Button>
      )}
      {isWaiting && isToday && !appointment.visitStarted && !appointment.patient.diedAt && can('appointment:book') && can('appointment:check-in') && (
        <Button variant="outlined" color="inherit" onClick={() => setDialog('change-doctor')}>
          Give to another doctor
        </Button>
      )}
      {isBooked && hasStarted && can('appointment:book') && (
        <Button color="inherit" onClick={() => ask('no-show')}>
          Patient didn't come
        </Button>
      )}
      {(isBooked || isWaiting) && !appointment.visitStarted && can('appointment:book') && (
        <Button color="error" onClick={() => ask('cancel')}>
          Cancel appointment
        </Button>
      )}

      {dialog === 'pay-and-check-in' && <CheckInPayment appointment={appointment} onClose={close} onSaved={closeWith} />}
      {dialog === 'pay' && (
        <PaymentDialog
          patientId={appointment.patient.id}
          patientName={appointment.patient.name}
          consultation={{ ...appointment, doctorName: appointment.doctor.name }}
          mutation={pay}
          toRequest={(payment) => ({ ...payment, appointmentId: id })}
          submitLabel="Take payment"
          onClose={close}
          onSaved={closeWith}
        />
      )}
      {dialog === 'reschedule' && <RescheduleDialog appointment={appointment} onClose={close} onSaved={closeWith} />}
      {dialog === 'change-doctor' && <ChangeDoctorDialog appointment={appointment} onClose={close} onSaved={closeWith} />}
      {ENDINGS[dialog] && (
        <FormDialog key={dialog} fields={[]} {...ENDINGS[dialog]} mutation={end} toPayload={(values) => ({ id, action: dialog, ...values })} onClose={close} onSaved={closeWith} />
      )}
    </ActionRow>
  )
}

/** One appointment: its ticket, and what happens next. Only the ticket prints. */
function AppointmentPage() {
  const { appointmentId } = useParams()
  const { can, hospital } = useAuth()
  const { data: appointment, isPending, error } = useAppointment(appointmentId)

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { patient } = appointment
  return (
    <>
      <RecordHeader
        photo={<PatientPhoto patient={patient} size={72} />}
        name={can('record:view') ? <Link component={RouterLink} to={patientPath(patient.id)} color="inherit">{patient.name}</Link> : patient.name}
        status={<AppointmentStatus appointment={appointment} />}
        facts={[
          ['Token', appointment.tokenNo],
          ...patientFacts(patient),
          ['Phone', patient.phone && <Link href={`tel:${patient.phone}`} color="inherit">{patient.phone}</Link>],
          ['Doctor', appointment.doctor.name],
          ['When', `${formatDay(appointment.startsAt)}, ${appointment.isWalkIn ? 'walk-in' : formatTime(appointment.startsAt)}`],
          ['Fee', sayFollowUp(appointment)],
          ['Reason', appointment.reason],
          ['Cancelled', appointment.cancelReason],
        ]}
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 340px' }, gap: 2.5, alignItems: 'start', '@media print': { display: 'block' } }}>
        <Box sx={{ '@media print': { display: 'none' } }}>
          <Panel title="Actions">
            <Actions appointment={appointment} />
          </Panel>
        </Box>
        {!appointment.emergencyId && <Ticket appointment={appointment} hospital={hospital} />}
      </Box>
    </>
  )
}

export default AppointmentPage
