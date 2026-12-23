import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import CalendarTodayOutlined from '@mui/icons-material/CalendarTodayOutlined'
import ChevronRightOutlined from '@mui/icons-material/ChevronRightOutlined'
import PersonOutlined from '@mui/icons-material/PersonOutlined'
import PaymentDialog from '../../components/billing/PaymentDialog.jsx'
import BookingStep from '../../components/booking/BookingStep.jsx'
import BookingSummary from '../../components/booking/BookingSummary.jsx'
import ChoiceCards from '../../components/booking/ChoiceCards.jsx'
import ChosenPatient from '../../components/booking/ChosenPatient.jsx'
import KnownVisits from '../../components/booking/KnownVisits.jsx'
import PatientPicker from '../../components/booking/PatientPicker.jsx'
import Refusal from '../../components/booking/Refusal.jsx'
import SlotPicker from '../../components/booking/SlotPicker.jsx'
import Columns from '../../components/common/Columns.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import { ANYWAY } from '../../constants/booking.js'
import { appointmentPath } from '../../constants/routes.js'
import { bookableDepartments, describeDepartment, describeDoctor, describeFee } from '../../helper/booking.js'
import { feeOn, sayFollowUp } from '../../helper/followUp.js'
import { useAddWalkIn, useBookAppointment } from '../../hooks/useAppointments.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useCreateBill } from '../../hooks/useBilling.js'
import { useDoctors } from '../../hooks/useDoctors.js'
import { useFollowUps } from '../../hooks/usePatients.js'
import { tokens } from '../../theme/tokens.js'
import { hospitalDay } from '../../utils/hospitalTime.js'

/**
 * Book a visit: patient, department, doctor, time. Each question appears once the
 * one before it is answered. Someone who is here now takes a token instead of a
 * time. Either way the ticket opens next.
 */
function BookAppointmentPage() {
  const { can } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [patient, setPatient] = useState(location.state?.patient ?? null) // chosen on the Patients page
  const [doctorId, setDoctorId] = useState(location.state?.doctorId ?? null) // from a referral
  const [departmentKey, setDepartmentKey] = useState(null)
  const [isWalkIn, setIsWalkIn] = useState(false)
  const [day, setDay] = useState(hospitalDay)
  const [startsAt, setStartsAt] = useState(null)
  const [reason, setReason] = useState('')
  const [paysNext, setPaysNext] = useState(false) // which of the two booking buttons was pressed
  const [payingFor, setPayingFor] = useState(null) // 'WALK_IN', or the appointment just booked
  const book = useBookAppointment()
  const walkIn = useAddWalkIn()
  const pay = useCreateBill()
  const { data: doctors, isPending, error } = useDoctors()

  const departments = bookableDepartments(doctors ?? [])
  const doctor = doctors?.find((item) => item.id === doctorId)
  // A doctor chosen on another page brings their department, and a single one needs no asking.
  const department =
    departments.find((item) => (doctor ? item.doctors.includes(doctor) : item.key === departmentKey)) ?? (departments.length === 1 ? departments[0] : undefined)

  // Whoever comes back soon enough pays less, or nothing: it depends on the day they come.
  const followUps = useFollowUps(patient?.id)
  const priceOf = (item) => feeOn(item, patient && followUps.data, isWalkIn ? hospitalDay() : day)
  const visit = doctor && priceOf(doctor)
  const hasFee = Boolean(visit?.consultationFee)
  const missing = [
    [!patient, 'Choose a patient'],
    [!department, 'Choose a department'],
    [!doctor, 'Choose a doctor'],
    [isWalkIn && doctor?.isAway, 'Choose another doctor'],
    [!isWalkIn && !startsAt, 'Pick a time'],
    [followUps.isLoading, 'Looking for earlier visits'],
  ].find(([isMissing]) => isMissing)?.[1]

  const details = { patientId: patient?.id, doctorId, reason }
  // Whoever goes on has read on this page that the doctor isn't in.
  const arrival = { ...details, ...(doctor?.notIn && { anyway: ['DOCTOR_NOT_IN'] }) }
  const openTicket = ({ appointment }) => navigate(appointmentPath(appointment.id), { replace: true })

  const chooseDoctor = (id) => {
    setDoctorId(id)
    setStartsAt(null)
    book.reset()
    walkIn.reset()
  }
  const chooseDepartment = (key) => {
    const { doctors: members } = departments.find((item) => item.key === key)
    setDepartmentKey(key)
    chooseDoctor(members.length === 1 ? members[0].id : null) // the only doctor there needs no asking
  }

  const bookTime = (thenPay, anyway) => {
    setPaysNext(thenPay)
    book.mutate({ ...details, startsAt, ...(anyway && { anyway }) }, {
      onSuccess: (answer) => (thenPay ? setPayingFor(answer.appointment) : openTicket(answer)),
      onError: (refusal) => {
        if (refusal.code === 'SLOT_TAKEN') setStartsAt(null)
      },
    })
  }
  const addWalkIn = (anyway) => {
    walkIn.reset()
    if (hasFee) setPayingFor('WALK_IN')
    else walkIn.mutate({ ...arrival, ...(anyway && { anyway }) }, { onSuccess: openTicket })
  }

  const hint = () => {
    if (missing) return null
    if (isWalkIn) return `They are checked in straight away and get the doctor's next token number${hasFee ? ', once the fee is paid' : ''}.`
    if (hasFee) return 'The fee can be paid now, or when the patient comes. They get their token once it is paid.'
    return 'The patient gets a ticket with a QR code to show at the front desk.'
  }

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  return (
    <Box>
      <PageHeader title="Book an appointment" description="Choose the patient, a department, a doctor and a time." />
      <Columns
        side={
          <BookingSummary
            patient={patient}
            department={department}
            doctor={doctor}
            visit={visit}
            startsAt={isWalkIn ? null : startsAt}
            isWalkIn={isWalkIn}
            refusal={
              !payingFor && (
                <Refusal
                  mutation={isWalkIn ? walkIn : book}
                  labels={isWalkIn ? ANYWAY.WALK_IN : ANYWAY.BOOK}
                  onAnyway={(anyway) => (isWalkIn ? addWalkIn(anyway) : bookTime(paysNext, anyway))}
                  sx={{ mt: 2 }}
                />
              )
            }
            hint={hint()}
          >
            {isWalkIn ? (
              <>
                <Button variant="contained" size="large" disabled={Boolean(missing)} loading={walkIn.isPending && !payingFor} onClick={() => addWalkIn()}>
                  {missing ?? (hasFee ? 'Take payment and give token' : 'Check in and give token')}
                </Button>
                {!missing && !hasFee && visit?.followUp && can('bill:create') && (
                  <Button variant="outlined" size="large" onClick={() => setPayingFor('WALK_IN')}>Something new: charge the full fee</Button>
                )}
              </>
            ) : (
              <>
                <Button variant="contained" size="large" disabled={Boolean(missing)} loading={book.isPending && !paysNext} onClick={() => bookTime(false)}>
                  {missing ?? 'Confirm booking'}
                </Button>
                {!missing && hasFee && can('bill:create') && (
                  <Button variant="outlined" size="large" loading={book.isPending && paysNext} onClick={() => bookTime(true)}>
                    Book and take payment
                  </Button>
                )}
              </>
            )}
          </BookingSummary>
        }
      >
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 3.5 }}>
          <BookingStep number={1} title="Patient">
            {patient ? (
              <>
                <ChosenPatient patient={patient} onClear={() => setPatient(null)} />
                <KnownVisits key={patient.id} patientId={patient.id} />
              </>
            ) : (
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 4, borderColor: tokens.line }}>
                <PatientPicker value={null} onChange={setPatient} autoFocus />
              </Paper>
            )}
          </BookingStep>

          <BookingStep number={2} title="Department">
            {departments.length === 0 && <Alert severity="info">No doctors yet. An admin adds them under Staff.</Alert>}
            <ChoiceCards
              name="department"
              label="Department"
              icon={CalendarTodayOutlined}
              aside={ChevronRightOutlined}
              value={department?.key}
              onChange={chooseDepartment}
              options={departments.map((item) => ({ key: item.key, title: item.name, highlight: describeFee(item.doctors), lines: [describeDepartment(item)] }))}
            />
          </BookingStep>

          {department && (
            <BookingStep number={3} title="Doctor">
              <ChoiceCards
                name="doctor"
                label="Doctor"
                icon={PersonOutlined}
                value={doctor?.id}
                onChange={chooseDoctor}
                options={department.doctors.map((item) => ({
                  key: item.id,
                  title: item.name,
                  highlight: item.specialty,
                  lines: [sayFollowUp(priceOf(item)), ...describeDoctor(item)].filter(Boolean),
                }))}
              />
            </BookingStep>
          )}

          {doctor && (
            <>
              <BookingStep number={4} title="Time">
                {can('appointment:check-in') && (
                  <ToggleButtonGroup exclusive color="primary" value={isWalkIn} onChange={(event, next) => next !== null && setIsWalkIn(next)} aria-label="When" sx={{ mb: 2.5, bgcolor: tokens.surface }}>
                    <ToggleButton value={false} sx={{ textTransform: 'none', px: 2 }}>Book a time</ToggleButton>
                    <ToggleButton value sx={{ textTransform: 'none', px: 2 }}>Here now, without a booking</ToggleButton>
                  </ToggleButtonGroup>
                )}
                {isWalkIn ? (
                  <Alert severity={doctor.notIn ? 'warning' : 'info'}>
                    {doctor.notIn ?? 'No time to choose: they wait by token number, after those who already have one.'}
                    {doctor.notIn && !doctor.isAway && ' Make sure that the doctor still sees this patient.'}
                  </Alert>
                ) : (
                  <SlotPicker
                    doctorId={doctor.id}
                    day={day}
                    onDayChange={(next) => {
                      setDay(next)
                      setStartsAt(null)
                    }}
                    value={startsAt}
                    onChange={(next) => {
                      setStartsAt(next)
                      book.reset()
                    }}
                  />
                )}
              </BookingStep>

              <TextField
                label="Reason for the visit (optional)"
                placeholder="For example, follow-up, or a cough for a week"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                multiline
                minRows={3}
                fullWidth
                slotProps={{ htmlInput: { maxLength: 255 }, inputLabel: { shrink: true } }}
              />
            </>
          )}
        </Box>
      </Columns>

      {payingFor && doctor && (
        <PaymentDialog
          patientId={patient?.id}
          patientName={patient?.name}
          consultation={{ ...(payingFor === 'WALK_IN' ? visit : payingFor), doctorName: doctor.name }}
          {...(payingFor === 'WALK_IN'
            ? {
                mutation: walkIn,
                toRequest: (payment) => ({ ...arrival, payment }),
                submitLabel: 'Take payment and give token',
                anyway: ANYWAY.WALK_IN,
                onClose: () => {
                  setPayingFor(null)
                  walkIn.reset()
                },
                onSaved: openTicket,
              }
            : {
                // The time is booked already: with or without the payment, the ticket is next.
                mutation: pay,
                toRequest: (payment) => ({ ...payment, appointmentId: payingFor.id }),
                submitLabel: 'Take payment',
                onClose: () => openTicket({ appointment: payingFor }),
                onSaved: () => openTicket({ appointment: payingFor }),
              })}
        />
      )}
    </Box>
  )
}

export default BookAppointmentPage
