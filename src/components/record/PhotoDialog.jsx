import { useEffect, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'
import Camera from './Camera.jsx'
import PatientPhoto from '../common/PatientPhoto.jsx'
import { shrinkPhoto } from '../../helper/shrinkPicture.js'
import { useRemovePhoto, useSavePhoto } from '../../hooks/useRecords.js'
import { tokens } from '../../theme/tokens.js'

const SIZE = 320
const hasCamera = () => Boolean(navigator.mediaDevices?.getUserMedia)

/** Take, choose, look at or remove the photo of a patient. */
function PhotoDialog({ patient, onClose }) {
  const save = useSavePhoto()
  const remove = useRemovePhoto()
  const [isLive, setIsLive] = useState(false)
  const [picked, setPicked] = useState(null) // { file, url }, not saved yet
  const [problem, setProblem] = useState('')
  const isBusy = save.isPending || remove.isPending
  const error = problem || save.error?.message || remove.error?.message

  useEffect(() => () => picked && URL.revokeObjectURL(picked.url), [picked])

  const show = (file) => {
    setIsLive(false)
    setProblem('')
    save.reset()
    setPicked({ file, url: URL.createObjectURL(file) })
  }
  const choose = (event) => {
    const [file] = event.target.files
    event.target.value = '' // so that the same file can be chosen again
    if (file) shrinkPhoto(file).then(show, (failure) => setProblem(failure.message))
  }
  const startCamera = () => {
    setPicked(null)
    setProblem('')
    setIsLive(true)
  }

  let picture = (
    <Box sx={{ width: '100%', maxWidth: SIZE, aspectRatio: '1', display: 'grid', placeItems: 'center', borderRadius: '8px', border: `1px dashed ${tokens.lineStrong}`, textAlign: 'center', p: 3 }}>
      <Typography color="textSecondary">No photo yet. It helps everyone see that they have the right person.</Typography>
    </Box>
  )
  if (patient.photoAt) picture = <PatientPhoto patient={patient} size={SIZE} />
  if (picked) picture = <Box component="img" src={picked.url} alt="The new photo" sx={{ width: '100%', maxWidth: SIZE, aspectRatio: '1', objectFit: 'cover', borderRadius: '8px' }} />
  if (isLive) picture = <Camera onTaken={show} />

  return (
    <Dialog open onClose={isBusy ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Photo of {patient.name}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'grid', justifyItems: 'center', gap: 2 }}>
          {picture}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1 }}>
            {hasCamera() && !isLive && <Button variant={patient.photoAt || picked ? 'outlined' : 'contained'} onClick={startCamera} disabled={isBusy}>{picked ? 'Take another' : 'Use the camera'}</Button>}
            <Button variant="outlined" component="label" disabled={isBusy}>
              Choose a picture
              <input type="file" hidden accept="image/*" aria-label="Photo" onChange={choose} />
            </Button>
          </Box>
          {error && <Alert severity="error" sx={{ width: '100%' }}>{error}</Alert>}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        {patient.photoAt && !picked && !isLive && <Button color="error" loading={remove.isPending} onClick={() => remove.mutate({ patientId: patient.id }, { onSuccess: onClose })} sx={{ mr: 'auto' }}>Remove photo</Button>}
        <Button color="inherit" onClick={onClose} disabled={isBusy}>{picked ? 'Cancel' : 'Close'}</Button>
        {picked && <Button variant="contained" loading={save.isPending} onClick={() => save.mutate({ patientId: patient.id, file: picked.file }, { onSuccess: onClose })}>Save photo</Button>}
      </DialogActions>
    </Dialog>
  )
}

export default PhotoDialog
