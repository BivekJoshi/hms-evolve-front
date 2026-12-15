import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import DoctorSelect from './DoctorSelect.jsx'
import SlotPicker from './SlotPicker.jsx'
import { useAppointmentAction } from '../../hooks/useAppointments.js'
import { hospitalDay } from '../../utils/hospitalTime.js'

/** Move a booking to another time, with the same doctor or another. */
function RescheduleDialog({ appointment, onClose, onSaved }) {
  const [doctorId, setDoctorId] = useState(appointment.doctor.id)
  const [day, setDay] = useState(() => [hospitalDay(appointment.startsAt), hospitalDay()].sort().at(-1))
  const [startsAt, setStartsAt] = useState(null)
  const move = useAppointmentAction()

  const choose = (setter) => (value) => {
    setter(value)
    setStartsAt(null)
  }

  return (
    <Dialog open onClose={move.isPending ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Reschedule {appointment.patient.name}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1, display: 'grid', gap: 2.5 }}>
          <DoctorSelect value={doctorId} onChange={choose(setDoctorId)} fullWidth />
          <SlotPicker doctorId={doctorId} day={day} onDayChange={choose(setDay)} value={startsAt} onChange={setStartsAt} />
          {move.isError && <Alert severity="error">{move.error.message}</Alert>}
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
          onClick={() => move.mutate({ id: appointment.id, action: 'reschedule', doctorId, startsAt }, { onSuccess: onSaved })}
        >
          Move appointment
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default RescheduleDialog
