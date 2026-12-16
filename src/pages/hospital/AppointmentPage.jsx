import { useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import CheckInPayment from '../../components/billing/CheckInPayment.jsx'
import PaymentDialog from '../../components/billing/PaymentDialog.jsx'
import RescheduleDialog from '../../components/booking/RescheduleDialog.jsx'
import Ticket from '../../components/booking/Ticket.jsx'
import ActionRow from '../../components/common/ActionRow.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import PatientPhoto from '../../components/common/PatientPhoto.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { APPOINTMENT_STATUS } from '../../constants/booking.js'
import { billPath, ROUTES, visitPath } from '../../constants/routes.js'
import { patientFacts } from '../../helper/patient.js'
import { useAppointment, useAppointmentAction } from '../../hooks/useAppointments.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useCreateBill } from '../../hooks/useBilling.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay, formatTime, hasPassed, hospitalDay } from '../../utils/hospitalTime.js'

const CANCEL_FIELDS = [{ name: 'reason', label: 'Reason', full: true, hint: 'Optional' }]

/** What can be done next, by where the appointment stands and what this person may do. */
function Actions({ appointment }) {
  const { can } = useAuth()
  const [dialog, setDialog] = useState(null) // 'reschedule' | 'cancel' | 'pay' | 'pay-and-check-in' | null
  const [notice, setNotice] = useState('')
  const action = useAppointmentAction()
  const cancel = useAppointmentAction()
  const pay = useCreateBill()
  const { id, status, paymentDue, amountDue, paidBill, consultationFee } = appointment

  const isBooked = status === 'BOOKED'
  const isWaiting = status === 'CHECKED_IN'
  const isToday = hospitalDay(appointment.startsAt) === hospitalDay()
  const hasStarted = hasPassed(appointment.startsAt)
  const run = (name) => action.mutate({ id, action: name })
  const running = (name) => action.isPending && action.variables?.action === name
  const close = () => setDialog(null)
  const closeWith = ({ message }) => {
    close()
    setNotice(message)
  }

  return (
    <ActionRow>
      {action.isSuccess && <Alert severity="success">{action.data.message}</Alert>}
      {notice && <Alert severity="success">{notice}</Alert>}
      {action.isError && <Alert severity="error">{action.error.message}</Alert>}

      {paymentDue && (
        <Alert severity="warning">
          {formatMoney(amountDue)} is not paid yet. Patients pay before they are checked in.
        </Alert>
      )}
      {status === 'CANCELLED' && paidBill && (
        <Alert severity="warning">This visit was paid for. {can('bill:refund') ? 'Open the receipt to refund it.' : 'An admin or accountant can refund it.'}</Alert>
      )}
      {paymentDue && isToday && can('appointment:check-in') && can('bill:create') && (
        <Button variant="contained" size="large" onClick={() => setDialog('pay-and-check-in')}>
          Take payment and check in
        </Button>
      )}
      {paymentDue && can('bill:create') && (
        <Button variant="outlined" color="inherit" size="large" onClick={() => setDialog('pay')}>
          Take payment only
        </Button>
      )}
      {isBooked && !paymentDue && isToday && can('appointment:check-in') && (
        <Button variant="contained" size="large" onClick={() => run('check-in')} loading={running('check-in')}>
          Check in and give token
        </Button>
      )}
      {isBooked && !isToday && (
        <Typography variant="body2" color="textSecondary">
          The patient can be checked in on {formatDay(appointment.startsAt)}.
        </Typography>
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
        <Button variant="contained" size="large" onClick={() => run('complete')} loading={running('complete')}>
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
      {isBooked && can('appointment:book') && (
        <Button variant="outlined" color="inherit" onClick={() => setDialog('reschedule')}>
          Reschedule
        </Button>
      )}
      {isBooked && hasStarted && can('appointment:book') && (
        <Button color="inherit" onClick={() => run('no-show')} loading={running('no-show')}>
          Patient didn't come
        </Button>
      )}
      {(isBooked || isWaiting) && !appointment.visitStarted && can('appointment:book') && (
        <Button color="error" onClick={() => setDialog('cancel')}>
          Cancel appointment
        </Button>
      )}

      {dialog === 'pay-and-check-in' && <CheckInPayment appointment={appointment} onClose={close} onSaved={closeWith} />}
      {dialog === 'pay' && (
        <PaymentDialog
          patientId={appointment.patient.id}
          patientName={appointment.patient.name}
          consultation={{ doctorName: appointment.doctor.name, fee: consultationFee }}
          mutation={pay}
          toRequest={(payment) => ({ ...payment, appointmentId: id })}
          submitLabel="Take payment"
          onClose={close}
          onSaved={closeWith}
        />
      )}
      {dialog === 'reschedule' && <RescheduleDialog appointment={appointment} onClose={close} onSaved={close} />}
      {dialog === 'cancel' && (
        <FormDialog
          title="Cancel this appointment?"
          text="The time becomes free for someone else. This can't be undone."
          fields={CANCEL_FIELDS}
          mutation={cancel}
          toPayload={(values) => ({ id, action: 'cancel', ...values })}
          submitLabel="Cancel appointment"
          onClose={close}
          onSaved={close}
        />
      )}
    </ActionRow>
  )
}

/** One appointment: its ticket, and what happens next. Only the ticket prints. */
function AppointmentPage() {
  const { appointmentId } = useParams()
  const { hospital } = useAuth()
  const { data: appointment, isPending, error } = useAppointment(appointmentId)

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  return (
    <>
      <RecordHeader
        photo={<PatientPhoto patient={appointment.patient} size={72} />}
        name={appointment.patient.name}
        status={<StatusChip status={appointment.status} meta={APPOINTMENT_STATUS} />}
        facts={[
          ['Token', appointment.tokenNo],
          ...patientFacts(appointment.patient),
          ['Doctor', appointment.doctor.name],
          ['When', `${formatDay(appointment.startsAt)}, ${appointment.isWalkIn ? 'walk-in' : formatTime(appointment.startsAt)}`],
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
        <Ticket appointment={appointment} hospital={hospital} />
      </Box>
    </>
  )
}

export default AppointmentPage
