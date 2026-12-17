import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import FormDialog from '../../form/FormDialog.jsx'
import { ANYWAY } from '../../constants/booking.js'
import { useAppointmentAction } from '../../hooks/useAppointments.js'
import { useDoctors } from '../../hooks/useDoctors.js'
import { formatMoney } from '../../utils/format.js'

/** Somebody who is waiting goes to another doctor, such as when theirs has to leave. */
function ChangeDoctorDialog({ appointment, onClose, onSaved }) {
  const { data: doctors, error } = useDoctors()
  const change = useAppointmentAction()
  if (error) return <Alert severity="error">{error.message}</Alert>
  if (!doctors) return null

  const { id, patient, doctor: current } = appointment
  const others = doctors.filter((doctor) => doctor.id !== current.id && !doctor.isAway)
  const options = others.map((doctor) => ({ value: String(doctor.id), label: [doctor.name, doctor.specialty ?? doctor.department?.name, formatMoney(doctor.consultationFee), doctor.notIn && 'not in now'].filter(Boolean).join(' · ') }))
  return (
    <FormDialog
      title={`Another doctor for ${patient.name}`}
      text="They get a new number at the end of that doctor's queue, and what they paid counts there too."
      fields={[{ name: 'doctorId', label: 'Doctor', type: 'select', options, required: true, full: true }]}
      mutation={change}
      toPayload={({ doctorId }) => ({ id, action: 'change-doctor', doctorId: Number(doctorId) })}
      submitLabel="Change doctor"
      onClose={onClose}
      onSaved={onSaved}
      errorAction={({ code }, sendAgain) => ANYWAY.CHANGE_DOCTOR[code] && <Button color="inherit" size="small" onClick={() => sendAgain({ anyway: [code] })}>{ANYWAY.CHANGE_DOCTOR[code]}</Button>}
    />
  )
}

export default ChangeDoctorDialog
