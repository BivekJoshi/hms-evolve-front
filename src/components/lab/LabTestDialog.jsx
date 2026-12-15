import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'
import TestPartsEditor from './TestPartsEditor.jsx'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { SAMPLE_TYPES } from '../../constants/lab.js'
import { newPart, toParts } from '../../helper/labTest.js'
import { useSaveLabTest } from '../../hooks/useLab.js'

const FIELDS = [
  { name: 'name', label: 'Test name', required: true, full: true, hint: 'For example, Blood count' },
  { name: 'sample', label: 'Sample', type: 'select', options: Object.entries(SAMPLE_TYPES).map(([value, label]) => ({ value, label })), required: true },
  { name: 'price', label: 'Price (NPR)', type: 'number', min: 0, step: 0.01, required: true, hint: 'Before tax' },
]

/** Add a test, or edit one with everything it measures. Saved in one go. */
function LabTestDialog({ test, onClose, onSaved }) {
  const [values, setValues] = useState(() => ({ name: test?.name ?? '', sample: test?.sample ?? 'BLOOD', price: String(test?.price ?? '') }))
  const [parts, setParts] = useState(() => (test ? test.parts.map(newPart) : [newPart()]))
  const save = useSaveLabTest()
  const ready = values.name.trim() && values.price !== '' && parts.every((part) => part.name.trim())
  const id = test?.id

  return (
    <Dialog open onClose={save.isPending ? undefined : onClose} maxWidth="md" fullWidth>
      <DialogTitle>{test ? `Edit ${test.name}` : 'Add a test'}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1 }}>
          <FormFieldGrid fields={FIELDS} values={values} onChange={(name, value) => setValues((current) => ({ ...current, [name]: value }))} disabled={save.isPending} />
        </Box>
        <Typography variant="h3" component="h2" sx={{ mt: 3 }}>What it measures</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          With the normal range for each. Leave a range blank if there is none.{test && ' Reports already made keep the ranges they had.'}
        </Typography>
        <TestPartsEditor parts={parts} onChange={setParts} />
        {save.isError && <Alert severity="error" sx={{ mt: 2 }}>{save.error.message}</Alert>}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose} disabled={save.isPending}>
          Cancel
        </Button>
        <Button variant="contained" onClick={() => save.mutate({ id, ...values, parts: toParts(parts) }, { onSuccess: onSaved })} disabled={!ready} loading={save.isPending}>
          Save test
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default LabTestDialog
