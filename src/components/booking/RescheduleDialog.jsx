import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'
import DoctorSelect from './DoctorSelect.jsx'
import Refusal from './Refusal.jsx'
import SlotPicker from './SlotPicker.jsx'
import { ANYWAY } from '../../constants/booking.js'
import { feeOn, sayFollowUp } from '../../helper/followUp.js'
import { useAppointmentAction } from '../../hooks/useAppointments.js'
import { useDoctors } from '../../hooks/useDoctors.js'
import { useFollowUps } from '../../hooks/usePatients.js'
import { formatMoney } from '../../utils/format.js'
import { hospitalDay } from '../../utils/hospitalTime.js'

/** Move a booking to another time, with the same doctor or another. */
function RescheduleDialog({ appointment, onClose, onSaved }) {
  const [doctorId, setDoctorId] = useState(appointment.doctor.id)
  const [day, setDay] = useState(() => [hospitalDay(appointment.startsAt), hospitalDay()].sort().at(-1))
  const [startsAt, setStartsAt] = useState(null)
  const move = useAppointmentAction()
  // While nothing is paid, another day or doctor can mean another fee.
  const isUnpaid = !appointment.paidBill
  const { data: doctors } = useDoctors()
  const followUps = useFollowUps(appointment.patient.id, { enabled: isUnpaid })
  const doctor = doctors?.find((item) => item.id === doctorId)
  const visit = doctor && feeOn(doctor, followUps.data, day)

  const choose = (setter) => (value) => {
    move.reset() // "Keep the full fee" was only about that doctor and day
    setter(value)
    setStartsAt(null)
  }

  const send = (anyway) => move.mutate({ id: appointment.id, action: 'reschedule', doctorId, startsAt, ...(anyway && { anyway }) }, { onSuccess: onSaved })

  return (
    <Dialog open onClose={move.isPending ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Reschedule {appointment.patient.name}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1, display: 'grid', gap: 2.5 }}>
          <DoctorSelect value={doctorId} onChange={choose(setDoctorId)} fullWidth />
          <SlotPicker doctorId={doctorId} day={day} onDayChange={choose(setDay)} value={startsAt} onChange={setStartsAt} />
          {isUnpaid && doctor && <Typography variant="body2" color="textSecondary">{sayFollowUp(visit) ?? `Fee: ${visit.consultationFee > 0 ? `${formatMoney(visit.consultationFee)} before tax` : 'free'}`}</Typography>}
          <Refusal mutation={move} labels={ANYWAY.RESCHEDULE} onAnyway={send} />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose}>
          Keep as it is
        </Button>
        <Button
          variant="contained"
          disabled={!startsAt}
          loading={move.isPending}
          onClick={() => send()}
        >
          Move appointment
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default RescheduleDialog
