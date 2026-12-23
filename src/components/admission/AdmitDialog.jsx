import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import BedSelect from './BedSelect.jsx'
import DepositFields from '../billing/DepositFields.jsx'
import DoctorSelect from '../booking/DoctorSelect.jsx'
import PatientPicker from '../booking/PatientPicker.jsx'
import Refusal from '../booking/Refusal.jsx'
import { EXPECTED_DAYS_FIELD, GIVE_BED_ANYWAY } from '../../constants/admission.js'
import { newRequestKey } from '../../helper/billMath.js'
import { NEW_DEPOSIT, toDepositPayment } from '../../helper/payment.js'
import { useAdmitPatient } from '../../hooks/useAdmissions.js'
import { useWards } from '../../hooks/useWards.js'

/**
 * Give a patient a bed and take the first deposit, in one step. `request` is
 * someone a doctor asked a bed for; without it the form asks who and for which doctor.
 */
function AdmitDialog({ request, onClose, onSaved }) {
  const wards = useWards()
  const admit = useAdmitPatient()
  const [requestKey] = useState(newRequestKey)
  const [patient, setPatient] = useState(null)
  const [doctorId, setDoctorId] = useState('')
  const [note, setNote] = useState('')
  const [expectedDays, setExpectedDays] = useState('')
  const [bedId, setBedId] = useState('')
  const [deposit, setDeposit] = useState(NEW_DEPOSIT)
  const [suggested, setSuggested] = useState('') // the ward's usual deposit, until someone types another
  const requestId = request?.id

  const chooseBed = (id, ward) => {
    admit.reset() // what was said about another bed doesn't count for this one
    setBedId(id)
    const usual = ward?.deposit ? String(ward.deposit) : ''
    if (deposit.treatment === suggested) setDeposit((current) => ({ ...current, treatment: usual }))
    setSuggested(usual)
  }

  const handleAdmit = (anyway) =>
    admit.mutate(
      { ...(requestId ? { id: requestId } : { patientId: patient?.id, doctorId, note: note.trim(), ...(expectedDays && { expectedDays: Number(expectedDays) }) }), bedId, deposit: toDepositPayment(deposit, requestKey), ...(anyway && { anyway }) },
      { onSuccess: onSaved },
    )

  return (
    <Dialog open onClose={admit.isPending ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{request ? `A bed for ${request.patient.name}` : 'Admit a patient'}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1, display: 'grid', gap: 2.5 }}>
          {request && (
            <Typography color="textSecondary">
              Asked for by {request.doctor.name}.{request.expectedDays && ` About ${request.expectedDays === 1 ? 'one day' : `${request.expectedDays} days`}.`}{request.note && ` ${request.note}`}
            </Typography>
          )}
          {!request && (
            <>
              <PatientPicker value={patient} onChange={setPatient} />
              <DoctorSelect value={doctorId} onChange={setDoctorId} fullWidth label="Doctor responsible" />
            </>
          )}
          <BedSelect wards={wards} value={bedId} onChange={chooseBed} />
          {!request && (
 <>
            <TextField type="number" label={EXPECTED_DAYS_FIELD.label} value={expectedDays} onChange={(event) => setExpectedDays(event.target.value)} helperText={EXPECTED_DAYS_FIELD.hint} slotProps={{ htmlInput: { min: 1, max: 365, inputMode: 'numeric' } }} />
            <TextField label="Note" value={note} onChange={(event) => setNote(event.target.value)} helperText="Optional. Nothing medical." slotProps={{ htmlInput: { maxLength: 255 } }} />
            </>
          )}
          <Box>
            <Typography sx={{ fontWeight: 600, mb: 1.5 }}>Deposit paid now</Typography>
            <Box sx={{ display: 'grid', gap: 2 }}>
              <DepositFields value={deposit} onChange={setDeposit} />
            </Box>
          </Box>
          <Refusal mutation={admit} labels={GIVE_BED_ANYWAY} onAnyway={handleAdmit} />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose} disabled={admit.isPending}>
          Not now
        </Button>
        <Button variant="contained" onClick={() => handleAdmit()} disabled={!bedId || !(request || (patient && doctorId))} loading={admit.isPending}>
          Admit
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AdmitDialog
