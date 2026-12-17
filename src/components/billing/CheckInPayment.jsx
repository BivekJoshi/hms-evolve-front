import PaymentDialog from './PaymentDialog.jsx'
import { ANYWAY } from '../../constants/booking.js'
import { useAppointmentAction } from '../../hooks/useAppointments.js'

/** Take the fee and check the patient in, in one step: both happen or neither. */
function CheckInPayment({ appointment, onClose, onSaved }) {
  const checkIn = useAppointmentAction()

  return (
    <PaymentDialog
      patientId={appointment.patient.id}
      patientName={appointment.patient.name}
      consultation={{ doctorName: appointment.doctor.name, fee: appointment.consultationFee }}
      mutation={checkIn}
      toRequest={(payment) => ({ id: appointment.id, action: 'check-in', payment })}
      submitLabel="Take payment and check in"
      anyway={ANYWAY.CHECK_IN}
      onClose={onClose}
      onSaved={onSaved}
    />
  )
}

export default CheckInPayment
