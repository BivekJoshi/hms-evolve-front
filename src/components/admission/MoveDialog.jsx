import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import BedSelect from './BedSelect.jsx'
import Refusal from '../booking/Refusal.jsx'
import { describeBed, GIVE_BED_ANYWAY } from '../../constants/admission.js'
import { useMovePatient } from '../../hooks/useAdmissions.js'
import { useWards } from '../../hooks/useWards.js'

/** To another bed. The day of the move is charged at the new bed's price. */
function MoveDialog({ admission, onClose }) {
  const wards = useWards()
  const move = useMovePatient()
  const [bedId, setBedId] = useState('')
  const { id, bed, patient } = admission

  const handleMove = (anyway) => move.mutate({ id, bedId, ...(anyway && { anyway }) }, { onSuccess: onClose })
  const chooseBed = (next) => {
    move.reset() // what was said about another bed doesn't count for this one
    setBedId(next)
  }

  return (
    <Dialog open onClose={move.isPending ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Move {patient.name}</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2 }}>Now in {describeBed(bed)}. Today and the following days are charged at the new bed's price.</DialogContentText>
        <Box sx={{ pt: 1, display: 'grid', gap: 2 }}>
          <BedSelect wards={wards} value={bedId} onChange={chooseBed} />
          <Refusal mutation={move} labels={GIVE_BED_ANYWAY} onAnyway={handleMove} />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose} disabled={move.isPending}>
          Not now
        </Button>
        <Button variant="contained" onClick={() => handleMove()} disabled={!bedId} loading={move.isPending}>
          Move
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default MoveDialog
