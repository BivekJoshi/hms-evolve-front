import { useState } from 'react'
import { useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import PrintOutlined from '@mui/icons-material/PrintOutlined'
import RescheduleDialog from '../../components/booking/RescheduleDialog.jsx'
import Ticket from '../../components/booking/Ticket.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { APPOINTMENT_STATUS } from '../../constants/booking.js'
import { useAppointment, useAppointmentAction } from '../../hooks/useAppointments.js'
import { useAuth } from '../../hooks/useAuth.js'
import { tokens } from '../../theme/tokens.js'
import { formatDay, formatTime, hasPassed, hospitalDay } from '../../utils/hospitalTime.js'

const CANCEL_FIELDS = [{ name: 'reason', label: 'Reason', full: true, hint: 'Optional' }]

/** What can be done next, by where the appointment stands and what this person may do. */
function Actions({ appointment }) {
  const { can } = useAuth()
  const [dialog, setDialog] = useState(null) // 'reschedule' | 'cancel' | null
  const action = useAppointmentAction()
  const cancel = useAppointmentAction()
  const { id, status } = appointment

  const isBooked = status === 'BOOKED'
  const isWaiting = status === 'CHECKED_IN'
  const isToday = hospitalDay(appointment.startsAt) === hospitalDay()
  const hasStarted = hasPassed(appointment.startsAt)
  const run = (name) => action.mutate({ id, action: name })
  const running = (name) => action.isPending && action.variables?.action === name
  const close = () => setDialog(null)

  return (
    <Box sx={{ display: 'grid', gap: 1.25 }}>
      {action.isSuccess && <Alert severity="success">{action.data.message}</Alert>}
      {action.isError && <Alert severity="error">{action.error.message}</Alert>}

      {isBooked && isToday && can('appointment:check-in') && (
        <Button variant="contained" size="large" onClick={() => run('check-in')} loading={running('check-in')}>
          Check in and give token
        </Button>
      )}
      {isBooked && !isToday && (
        <Typography variant="body2" color="text.secondary">
          The patient can be checked in on {formatDay(appointment.startsAt)}.
        </Typography>
      )}
      {isWaiting && can('appointment:complete') && (
        <Button variant="contained" size="large" onClick={() => run('complete')} loading={running('complete')}>
          Complete visit
        </Button>
      )}
      <Button variant="outlined" color="inherit" size="large" startIcon={<PrintOutlined />} onClick={() => window.print()}>
        Print ticket
      </Button>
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
      {(isBooked || isWaiting) && can('appointment:book') && (
        <Button color="error" onClick={() => setDialog('cancel')}>
          Cancel appointment
        </Button>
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
