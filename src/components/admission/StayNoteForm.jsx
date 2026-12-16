import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import UnsavedGuard from '../common/UnsavedGuard.jsx'
import AllergyAlert from '../visit/AllergyAlert.jsx'
import PrescriptionEditor from '../visit/PrescriptionEditor.jsx'
import PrescriptionWarnings from '../visit/PrescriptionWarnings.jsx'
import TemplateTools from '../visit/TemplateTools.jsx'
import { LEAVING_AS, OUTCOME_NOTES } from '../../constants/admission.js'
import { NOTE_KINDS } from '../../constants/visit.js'
import { newEditorId, newMedicine, toFormValues, toPayload } from '../../helper/consultation.js'
import { addTemplate, isAnswered } from '../../helper/prescribing.js'
import { useWriteRound, useWriteSummary } from '../../hooks/useAdmissions.js'
import { useMedicineWarnings } from '../../hooks/usePrescribing.js'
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
  const [reason, setReason] = useState('') // to go on in spite of a warning
  const [leaving, setLeaving] = useState({ outcome: 'HOME', outcomeNote: '' })
  const set = (name, value) => setValues((current) => ({ ...current, [name]: value }))

  const payload = toPayload(values, medicines)
  const { medicines: prescribed, ...written } = payload
  const isEmpty = prescribed.length === 0 && !Object.values(written).some((text) => text.trim())
  const unnamed = prescribed.some((medicine) => !medicine.name)
  const fields = NOTE_KINDS[kind].fields
  const { warnings, recheck } = useMedicineWarnings({ stayId: id, kind }, prescribed, care.allergies)
  const isSafe = isAnswered(warnings, reason)
  const missing = fields.filter((field) => field.required && !values[field.name].trim()).map((field) => field.name)
  const hasDied = Boolean(admission.patient.diedAt)
  const needsNote = kind === 'DISCHARGE' && !hasDied && (leaving.outcome === 'REFERRED' || leaving.outcome === 'AGAINST_ADVICE')
  const lacksNote = needsNote && !leaving.outcomeNote.trim()

  const handleSave = () => {
    setTried(true)
    if (unnamed || missing.length || !isSafe || lacksNote) return
    save.mutate({ id, ...payload, ...(kind === 'DISCHARGE' && leaving), editor, warningReason: reason }, { onSuccess: onClose, onError: (error) => error.code === 'REASON_NEEDED' && recheck() })
  }

  return (
    <Panel
      title={TEXT[kind].title}
      action={
        <TemplateTools
          payload={payload}
          onUse={(template) => {
            // Only what this kind of note has a place for.
            const { name: _name, ...rest } = template
            setValues((current) => addTemplate(current, Object.fromEntries(Object.entries(rest).filter(([name]) => fields.some((field) => field.name === name)))))
            setMedicines((current) => [...current, ...template.medicines.map(newMedicine)])
          }}
        />
      }
    >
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
        <PrescriptionWarnings warnings={warnings} reason={reason} onReason={setReason} isMissing={tried && !isSafe} />
        {kind === 'DISCHARGE' && !hasDied && (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '260px 1fr' }, gap: 2 }}>
            <TextField select label="How the patient leaves" value={leaving.outcome} onChange={(event) => setLeaving({ ...leaving, outcome: event.target.value })}>
              {Object.entries(LEAVING_AS).map(([value, label]) => (
                <MenuItem key={value} value={value}>{label}</MenuItem>
              ))}
            </TextField>
            {leaving.outcome !== 'HOME' && (
              <TextField
                label={OUTCOME_NOTES[leaving.outcome]}
                required={needsNote}
                value={leaving.outcomeNote}
                onChange={(event) => setLeaving({ ...leaving, outcomeNote: event.target.value })}
                error={tried && lacksNote}
                helperText={tried && lacksNote ? 'Write this first' : 'It is printed on the summary'}
                slotProps={{ htmlInput: { maxLength: 255 } }}
              />
            )}
          </Box>
        )}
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
        <Typography variant="body2" color="textSecondary">
          It can't be changed after saving. To correct something, write another {kind === 'ROUND' ? 'round' : 'summary'}.
        </Typography>
      </Box>
      <UnsavedGuard hasChanges={!isEmpty && !save.isSuccess} />
    </Panel>
  )
}

export default StayNoteForm
