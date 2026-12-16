import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import Paper from '@mui/material/Paper'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import PaymentDialog from '../../components/billing/PaymentDialog.jsx'
import DoctorSelect from '../../components/booking/DoctorSelect.jsx'
import PatientPicker from '../../components/booking/PatientPicker.jsx'
import SlotPicker from '../../components/booking/SlotPicker.jsx'
import Columns from '../../components/common/Columns.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import { appointmentPath } from '../../constants/routes.js'
import { useAddWalkIn, useBookAppointment } from '../../hooks/useAppointments.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useDoctors } from '../../hooks/useDoctors.js'
import { tokens } from '../../theme/tokens.js'
import { hospitalDay } from '../../utils/hospitalTime.js'

function Section({ title, children }) {
  return (
    <Box component="section" sx={{ p: { xs: 2.5, md: 3.5 }, '& + &': { borderTop: `1px solid ${tokens.line}` } }}>
      <Typography variant="h3" component="h2" sx={{ mb: 2 }}>
        {title}
      </Typography>
      {children}
    </Box>
  )
}

/** Book a time, or add someone who is here now. Either way the ticket opens next. */
function BookAppointmentPage() {
  const { can } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [patient, setPatient] = useState(location.state?.patient ?? null) // chosen on the Patients page
  const [doctorId, setDoctorId] = useState(location.state?.doctorId ?? '') // from a referral
  const [isWalkIn, setIsWalkIn] = useState(false)
  const [day, setDay] = useState(hospitalDay)
  const [startsAt, setStartsAt] = useState(null)
  const [reason, setReason] = useState('')
  const book = useBookAppointment()
  const walkIn = useAddWalkIn()
  const save = isWalkIn ? walkIn : book
  const [paying, setPaying] = useState(false)
  const { data: doctors = [] } = useDoctors()
  const doctor = doctors.find((item) => item.id === doctorId)
  // A booking can be paid for later, on its ticket; someone here now pays first.
  const paysNow = isWalkIn && Boolean(doctor?.consultationFee)

  const ready = Boolean(patient && doctorId && (isWalkIn || startsAt))

  const details = { patientId: patient?.id, doctorId, reason }
  const openTicket = ({ appointment }) => navigate(appointmentPath(appointment.id), { replace: true })

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!ready) return
    if (paysNow) {
      walkIn.reset()
      setPaying(true)
      return
    }
    save.mutate(isWalkIn ? details : { ...details, startsAt }, {
      onSuccess: openTicket,
      onError: (error) => {
        if (error.code === 'SLOT_TAKEN') setStartsAt(null)
      },
    })
  }

  return (
    <Box>
      <PageHeader title="New appointment" />
      <Box component="form" noValidate onSubmit={handleSubmit}>
        <Columns
          sideWidth="minmax(0, 1fr)"
          side={
            <Paper variant="outlined" sx={{ borderColor: tokens.line }}>
              <Section title="When">
                {can('appointment:check-in') && (
                  <RadioGroup row value={String(isWalkIn)} onChange={(event) => setIsWalkIn(event.target.value === 'true')} aria-label="When" sx={{ mb: 2 }}>
                    <FormControlLabel value="false" control={<Radio />} label="Book a time" />
                    <FormControlLabel value="true" control={<Radio />} label="Here now, without a booking" />
                  </RadioGroup>
                )}
                {isWalkIn && <Typography color="textSecondary">They are checked in straight away and get the doctor's next token number.</Typography>}
                {!isWalkIn && !doctorId && <Typography color="textSecondary">Choose a doctor to see the free times.</Typography>}
                {!isWalkIn && doctorId && (
                  <SlotPicker
                    doctorId={doctorId}
                    day={day}
                    onDayChange={(next) => {
                      setDay(next)
                      setStartsAt(null)
                    }}
                    value={startsAt}
                    onChange={setStartsAt}
                  />
                )}
              </Section>

              <Box sx={{ p: { xs: 2.5, md: 3.5 }, borderTop: `1px solid ${tokens.line}` }}>
                {save.isError && !paying && <Alert severity="error" sx={{ mb: 2 }}>{save.error.message}</Alert>}
                <Button type="submit" variant="contained" size="large" disabled={!ready} loading={save.isPending}>
                  {paysNow ? 'Continue to payment' : isWalkIn ? 'Check in and give token' : 'Book appointment'}
                </Button>
              </Box>
            </Paper>
          }
        >
          <Paper variant="outlined" sx={{ borderColor: tokens.line }}>
            <Section title="Patient">
              <PatientPicker value={patient} onChange={setPatient} />
            </Section>

            <Section title="Doctor">
              <DoctorSelect
                value={doctorId}
                onChange={(id) => {
                  setDoctorId(id)
                  setStartsAt(null)
                }}
                fullWidth
              />
            </Section>

            <Section title="Reason for the visit">
              <TextField label="Reason" value={reason} onChange={(event) => setReason(event.target.value)} fullWidth helperText="Optional" slotProps={{ htmlInput: { maxLength: 255 } }} />
            </Section>
          </Paper>
        </Columns>
      </Box>
      {paying && doctor && (
        <PaymentDialog
          patientId={patient?.id}
          patientName={patient?.name}
          consultation={{ doctorName: doctor.name, fee: doctor.consultationFee }}
          mutation={walkIn}
          toRequest={(payment) => ({ ...details, payment })}
          submitLabel="Take payment and give token"
          onClose={() => setPaying(false)}
          onSaved={openTicket}
        />
      )}
    </Box>
  )
}

export default BookAppointmentPage
