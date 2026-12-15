import { useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import CheckInPayment from '../../components/billing/CheckInPayment.jsx'
import PaymentDialog from '../../components/billing/PaymentDialog.jsx'
import RescheduleDialog from '../../components/booking/RescheduleDialog.jsx'
import Ticket from '../../components/booking/Ticket.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { APPOINTMENT_STATUS } from '../../constants/booking.js'
import { billPath, ROUTES, visitPath } from '../../constants/routes.js'
import { useAppointment, useAppointmentAction } from '../../hooks/useAppointments.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useCreateBill } from '../../hooks/useBilling.js'
import { tokens } from '../../theme/tokens.js'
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
    <Box sx={{ display: 'grid', gap: 1.25 }}>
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
        <Typography variant="body2" color="text.secondary">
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
    </Box>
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
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '340px 320px' }, gap: 3, alignItems: 'start', justifyContent: 'center', '@media print': { display: 'block' } }}>
      <Ticket appointment={appointment} hospitalName={hospital.name} />
      <Paper variant="outlined" sx={{ p: 3, borderColor: tokens.line, borderRadius: 3, '@media print': { display: 'none' } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="h3" component="h1">
            {appointment.patient.name}
          </Typography>
          <StatusChip status={appointment.status} meta={APPOINTMENT_STATUS} />
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
          {formatDay(appointment.startsAt)}, {appointment.isWalkIn ? 'walk-in' : formatTime(appointment.startsAt)}
          {appointment.reason && ` · ${appointment.reason}`}
          {appointment.cancelReason && ` · Cancelled: ${appointment.cancelReason}`}
        </Typography>
        <Actions appointment={appointment} />
      </Paper>
    </Box>
  )
}

export default AppointmentPage
