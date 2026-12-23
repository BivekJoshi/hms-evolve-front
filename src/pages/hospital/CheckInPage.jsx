import { useRef, useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import PhotoCameraOutlined from '@mui/icons-material/PhotoCameraOutlined'
import QrCodeScannerOutlined from '@mui/icons-material/QrCodeScannerOutlined'
import CheckInPayment from '../../components/billing/CheckInPayment.jsx'
import AppointmentStatus from '../../components/booking/AppointmentStatus.jsx'
import Refusal from '../../components/booking/Refusal.jsx'
import TicketCamera from '../../components/booking/TicketCamera.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import { ANYWAY, showCode } from '../../constants/booking.js'
import { appointmentPath, billPath, ROUTES } from '../../constants/routes.js'
import { canCheckIn, sayRoom } from '../../helper/booking.js'
import { sayFollowUp } from '../../helper/followUp.js'
import { useAppointment, useAppointmentAction, useFindTicket } from '../../hooks/useAppointments.js'
import { useAuth } from '../../hooks/useAuth.js'
import { fonts, tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'
import { describeAge, formatDay, formatTime } from '../../utils/hospitalTime.js'

const canScanWithCamera = () => 'BarcodeDetector' in window && Boolean(navigator.mediaDevices?.getUserMedia)

const ENDED = {
  COMPLETED: 'This visit is already completed.',
  CANCELLED: 'This booking was cancelled. Book a new appointment.',
}

/** Why this booking can't be checked in, or null. */
function whyNot(appointment) {
  const { status, startsAt, patient } = appointment
  if (patient.diedAt) return 'This patient has died.'
  if (status === 'CHECKED_IN' || canCheckIn(appointment)) return null
  return ENDED[status] ?? `This booking ${status === 'NO_SHOW' ? 'was' : 'is'} for ${formatDay(startsAt)}. Open the ticket and reschedule it to check the patient in today.`
}

function Detail({ label, children }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography component="dt" variant="body2" color="textSecondary">{label}</Typography>
      <Typography component="dd" sx={{ m: 0, fontWeight: 600, overflowWrap: 'anywhere' }}>{children}</Typography>
    </Box>
  )
}

/** The booking on the ticket, and the one thing to do with it. */
function Booking({ appointment, isJustNow, action, onCheckIn, onFullFee }) {
  const { can } = useAuth()
  const { patient, doctor, department, status, tokenNo, paymentDue, amountDue, paidBill } = appointment
  const reason = whyNot(appointment)
  const isWaiting = status === 'CHECKED_IN'

  return (
    <Paper variant="outlined" component="section" sx={{ p: { xs: 2, md: 3 }, borderRadius: 4, borderColor: tokens.line }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1.5 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h2" sx={{ overflowWrap: 'anywhere' }}>{patient.name}</Typography>
          <Typography color="textSecondary">{[`No. ${patient.patientNo}`, describeAge(patient), patient.phone].filter(Boolean).join(' · ')}</Typography>
        </Box>
        <AppointmentStatus appointment={appointment} />
      </Box>

      <Box component="dl" sx={{ m: 0, mt: 2.5, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 290px), 1fr))', gap: 2 }}>
        <Detail label="When">{formatDay(appointment.startsAt)}, {appointment.isWalkIn ? 'walk-in' : `${formatTime(appointment.startsAt)} – ${formatTime(appointment.endsAt)}`}</Detail>
        <Detail label="Doctor">{doctor.name}</Detail>
        <Detail label="Department">{department?.name ?? doctor.specialty ?? '—'}</Detail>
        <Detail label="Room">{doctor.room ?? '—'}</Detail>
        <Detail label="Fee">{paidBill ? 'Paid' : paymentDue ? `${formatMoney(amountDue)}, not paid yet` : '—'}</Detail>
        {appointment.followUp && <Detail label="Follow-up">{sayFollowUp(appointment)}</Detail>}
        <Detail label="Ticket"><Box component="span" sx={{ fontFamily: fonts.mono }}>{showCode(appointment.bookingCode)}</Box></Detail>
      </Box>

      <Box sx={{ mt: 3, pt: 2.5, borderTop: `1px solid ${tokens.line}` }}>
        {isWaiting && (
          <Box role="status" sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 4, rowGap: 1 }}>
            <Box>
              <Typography variant="body2" color="textSecondary">Token number</Typography>
              <Typography sx={{ fontFamily: fonts.display, fontSize: '4rem', fontWeight: 700, lineHeight: 1, color: tokens.ward }}>{tokenNo}</Typography>
            </Box>
            <Typography sx={{ flex: '1 1 240px' }}>
              {isJustNow ? (
                <>Checked in just now. Tell the patient their token number{doctor.room && `, and to wait at ${sayRoom(doctor.room)}`}.</>
              ) : (
                `Already checked in at ${formatTime(appointment.checkedInAt)}.`
              )}
            </Typography>
          </Box>
        )}
        {reason && <Alert severity="warning">{reason}</Alert>}
        <Refusal mutation={action} labels={ANYWAY.CHECK_IN} onAnyway={onCheckIn} sx={{ mb: 2 }} />
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: isWaiting || reason ? 2.5 : 0 }}>
          {!isWaiting && !reason && (
            <Button variant="contained" size="large" loading={action.isPending} onClick={() => onCheckIn()}>
              {paymentDue ? 'Take payment and check in' : 'Check in and give token'}
            </Button>
          )}
          {!isWaiting && !reason && !paymentDue && appointment.followUp?.fullFee && can('bill:create') && (
            <Button variant="outlined" color="inherit" size="large" onClick={onFullFee}>Something new: charge the full fee</Button>
          )}
          <Button variant="outlined" color="inherit" size="large" component={RouterLink} to={appointmentPath(appointment.id)}>
            Open ticket
          </Button>
          {isWaiting && paidBill && can('bill:view') && (
            <Button variant="outlined" color="inherit" size="large" component={RouterLink} to={billPath(paidBill.id)}>
              Open receipt
            </Button>
          )}
        </Box>
      </Box>
    </Paper>
  )
}

/**
 * Patients arriving with a ticket, one after another: scan, press one button, read
 * out the number. A handheld scanner types the code and presses Enter, so the box
 * keeps the cursor and is ready for the next ticket at once.
 */
function CheckInPage() {
  const input = useRef(null)
  const [code, setCode] = useState('')
  const [appointmentId, setAppointmentId] = useState(null)
  const [isJustNow, setIsJustNow] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [isPaying, setIsPaying] = useState(false)
  const find = useFindTicket()
  const action = useAppointmentAction()
  const { data: appointment } = useAppointment(appointmentId)

  const startAgain = () => {
    setCode('')
    setAppointmentId(null)
    setIsJustNow(false)
    setIsScanning(false)
    find.reset()
    action.reset()
    input.current?.focus()
  }
  const findBooking = (raw) => {
    const typed = raw.trim()
    if (!typed) return
    startAgain()
    find.mutate(typed, { onSuccess: (found) => setAppointmentId(found.appointment.id) })
  }
  const checkedIn = ({ alreadyCheckedIn }) => {
    setIsPaying(false)
    setIsJustNow(!alreadyCheckedIn)
    input.current?.focus()
  }
  const checkIn = (anyway) => {
    if (!appointment) return
    if (appointment.paymentDue) setIsPaying(true)
    else action.mutate({ id: appointment.id, action: 'check-in', ...(anyway && { anyway }) }, { onSuccess: checkedIn })
  }

  return (
    <Box>
      <PageHeader title="Patient check-in" description="Scan the QR code on the patient's ticket, or type the code printed under it." />

      <Paper
        variant="outlined"
        component="form"
        onSubmit={(event) => {
          event.preventDefault()
          findBooking(code)
        }}
        sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, p: 2, mb: 2.5, borderRadius: 4, borderColor: tokens.line }}
      >
        <TextField
          inputRef={input}
          autoFocus
          label="Ticket code"
          placeholder="K7QM-4XPA"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          autoComplete="off"
          slotProps={{ htmlInput: { spellCheck: false, maxLength: 40 }, inputLabel: { shrink: true } }}
          sx={{ flex: '0 1 300px', '& .MuiInputBase-root': { height: 44 }, '& input': { fontFamily: fonts.mono, letterSpacing: '0.1em', textTransform: 'uppercase' } }}
        />
        <Button type="submit" variant="contained" size="large" disabled={!code.trim()} loading={find.isPending}>Find booking</Button>
        {canScanWithCamera() && (
          <Button variant="outlined" size="large" startIcon={<PhotoCameraOutlined />} onClick={() => setIsScanning(true)}>Use camera</Button>
        )}
        {(appointment || find.isError) && <Button size="large" onClick={startAgain}>Next patient</Button>}
      </Paper>

      {find.isPending && <PageLoader />}
      {find.isError && (
        <Alert severity="error" action={<Button color="inherit" size="small" component={RouterLink} to={ROUTES.APPOINTMENTS}>Open the list</Button>}>
          {find.error.message}
        </Alert>
      )}
      {appointment && <Booking appointment={appointment} isJustNow={isJustNow} action={action} onCheckIn={checkIn} onFullFee={() => setIsPaying(true)} />}
      {!appointment && find.isIdle && (
        <Paper variant="outlined" sx={{ py: 7, px: 2, textAlign: 'center', borderRadius: 4, borderColor: tokens.line }}>
          <QrCodeScannerOutlined aria-hidden sx={{ fontSize: 40, color: tokens.slate }} />
          <Typography variant="h3" component="p" sx={{ mt: 1 }}>Waiting for a ticket</Typography>
          <Typography color="textSecondary">The booking shows here once its code is scanned or typed.</Typography>
        </Paper>
      )}

      {isScanning && <TicketCamera onCode={findBooking} onClose={() => setIsScanning(false)} />}
      {isPaying && appointment && <CheckInPayment appointment={appointment} onClose={() => setIsPaying(false)} onSaved={checkedIn} />}
    </Box>
  )
}

export default CheckInPage
