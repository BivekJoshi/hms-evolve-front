import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import UnsavedGuard from '../common/UnsavedGuard.jsx'
import AllergyAlert from '../visit/AllergyAlert.jsx'
import PrescriptionEditor from '../visit/PrescriptionEditor.jsx'
import { NOTE_KINDS } from '../../constants/visit.js'
import { newEditorId, toFormValues, toPayload } from '../../helper/consultation.js'
import { useWriteRound, useWriteSummary } from '../../hooks/useAdmissions.js'
import { hospitalDay } from '../../utils/hospitalTime.js'

const TEXT = {
  ROUND: { title: 'New round', medicines: 'New medicines', save: 'Save round' },
  DISCHARGE: { title: 'Discharge summary', medicines: 'Medicines to take home', save: 'Save summary' },
}

/** A round, or with kind DISCHARGE the summary. Saved once: what comes later is another note. */
function StayNoteForm({ admission, kind, onClose }) {
  const { id, care } = admission
  const round = useWriteRound()
  const summary = useWriteSummary()
  const save = kind === 'ROUND' ? round : summary
  const [values, setValues] = useState(() => toFormValues(null))
  const [medicines, setMedicines] = useState([])
  const [editor] = useState(newEditorId) // sent again after a lost reply, it is still the same note
  const [tried, setTried] = useState(false)
  const set = (name, value) => setValues((current) => ({ ...current, [name]: value }))

  const payload = toPayload(values, medicines)
  const { medicines: prescribed, ...written } = payload
  const isEmpty = prescribed.length === 0 && !Object.values(written).some((text) => text.trim())
  const unnamed = prescribed.some((medicine) => !medicine.name)
  const fields = NOTE_KINDS[kind].fields
  const missing = fields.filter((field) => field.required && !values[field.name].trim()).map((field) => field.name)

  const handleSave = () => {
    setTried(true)
    if (unnamed || missing.length) return
    save.mutate({ id, ...payload, editor }, { onSuccess: onClose })
  }

  return (
    <Panel title={TEXT[kind].title}>
      <Box sx={{ display: 'grid', gap: 2 }}>
        {fields.map((field) => {
          const isMissing = tried && missing.includes(field.name)
          return (
            <TextField
              key={field.name}
              label={field.label}
              required={field.required}
              multiline
              minRows={field.minRows}
              fullWidth
              value={values[field.name]}
              onChange={(event) => set(field.name, event.target.value)}
              error={isMissing}
              helperText={isMissing ? 'Write this first' : field.hint}
              slotProps={{ htmlInput: { maxLength: 5000 } }}
            />
          )
        })}
        <Typography sx={{ fontWeight: 600, mt: 1 }}>{TEXT[kind].medicines}</Typography>
        <AllergyAlert allergies={care.allergies} checked={care.allergiesChecked} />
        <PrescriptionEditor medicines={medicines} onChange={setMedicines} showMissing={tried && unnamed} />
        {kind === 'DISCHARGE' && (
          <TextField
            type="date"
            label="Come back on"
            value={values.followUpOn}
            onChange={(event) => set('followUpOn', event.target.value)}
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: hospitalDay() } }}
            helperText="Optional"
            sx={{ justifySelf: 'start' }}
          />
        )}
        {save.isError && <Alert severity="error">{save.error.message}</Alert>}
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
          <Button variant="contained" size="large" onClick={handleSave} disabled={isEmpty} loading={save.isPending}>
            {TEXT[kind].save}
          </Button>
          <Button color="inherit" onClick={onClose} disabled={save.isPending}>
            Discard
          </Button>
        </Box>
        <Typography variant="body2" color="text.secondary">
          It can't be changed after saving. To correct something, write another {kind === 'ROUND' ? 'round' : 'summary'}.
        </Typography>
      </Box>
      <UnsavedGuard hasChanges={!isEmpty && !save.isSuccess} />
    </Panel>
  )
}

export default StayNoteForm
