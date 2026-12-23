import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import AllergyAlert from './AllergyAlert.jsx'
import PrescriptionEditor from './PrescriptionEditor.jsx'
import PrescriptionWarnings from './PrescriptionWarnings.jsx'
import TemplateTools from './TemplateTools.jsx'
import Panel from '../common/Panel.jsx'
import UnsavedGuard from '../common/UnsavedGuard.jsx'
import { CONSULTATION_FIELDS } from '../../constants/visit.js'
import DateField from '../../form/DateField.jsx'
import { newEditorId, newMedicine, toFormValues, toPayload } from '../../helper/consultation.js'
import { hasHalfDate } from '../../helper/halfDate.js'
import { addTemplate, isAnswered } from '../../helper/prescribing.js'
import { useMedicineWarnings } from '../../hooks/usePrescribing.js'
import { useSaveConsultation } from '../../hooks/useVisit.js'
import { formatDay, hospitalDay } from '../../utils/hospitalTime.js'

/**
 * The doctor's notes and prescription. Saved as a draft as often as wanted;
 * finishing ends the visit and locks it. The form starts from the visit it was
 * given and keeps its own copy, so nothing arriving later overwrites typing.
 */
function ConsultationForm({ visit }) {
  const { appointment, consultation, history, allergies, allergiesChecked } = visit
  const [values, setValues] = useState(() => toFormValues(consultation))
  const [medicines, setMedicines] = useState(() => (consultation?.medicines ?? []).map(newMedicine))
  const [version, setVersion] = useState(consultation?.version ?? 0)
  const [saved, setSaved] = useState(() => JSON.stringify(toPayload(values, medicines)))
  const [editor] = useState(newEditorId)
  const [finishing, setFinishing] = useState(false)
  const [checkedFor, setCheckedFor] = useState(null) // 'draft' | 'finish': which rules to show as unmet
  const [reason, setReason] = useState('') // to go on in spite of a warning
  const save = useSaveConsultation()

  const payload = toPayload(values, medicines)
  const hasChanges = JSON.stringify(payload) !== saved

  const { warnings, recheck } = useMedicineWarnings({ visitId: appointment.id }, payload.medicines, allergies)
  const isSafe = isAnswered(warnings, reason)

  const unnamed = payload.medicines.some((medicine) => !medicine.name)
  const lastPrescription = history.find((past) => past.medicines.length > 0)

  const submit = (finish) => {
    if (hasHalfDate()) return
    if (unnamed) {
      setCheckedFor('draft')
      return
    }
    save.mutate(
      { id: appointment.id, ...payload, version, editor, finish, warningReason: reason },
      {
        onSuccess: ({ visit: next }) => {
          setVersion(next.consultation.version)
          setSaved(JSON.stringify(payload))
          setCheckedFor(null)
        },
        onError: (error) => error.code === 'REASON_NEEDED' && recheck(),
        onSettled: () => setFinishing(false),
      },
    )
  }

  const askToFinish = () => {
    setCheckedFor('finish')
    if (values.diagnosis.trim() && !unnamed && isSafe && !hasHalfDate()) setFinishing(true)
  }

  return (
    <Box sx={{ display: 'grid', gap: 2.5 }}>
      <Panel
        title="Notes"
        action={
          <TemplateTools
            payload={payload}
            onUse={(template) => {
              setValues((current) => addTemplate(current, template))
              setMedicines((current) => [...current, ...template.medicines.map(newMedicine)])
            }}
          />
        }
      >
        <Box sx={{ display: 'grid', gap: 2 }}>
          {CONSULTATION_FIELDS.map((field) => {
            const missing = field.name === 'diagnosis' && checkedFor === 'finish' && !values.diagnosis.trim()
            return (
              <TextField
                key={field.name}
                label={field.label}
                multiline
                minRows={field.minRows}
                fullWidth
                value={values[field.name]}
                onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))}
                error={missing}
                helperText={field.name === 'diagnosis' ? 'Needed to finish the visit. It can be provisional.' : undefined}
                slotProps={{ htmlInput: { maxLength: 5000 } }}
              />
            )
          })}
        </Box>
      </Panel>

      <Panel
        title="Prescription"
        action={
          lastPrescription && (
            <Button size="small" variant="outlined" onClick={() => setMedicines((current) => [...current, ...lastPrescription.medicines.map(newMedicine)])}>
              Copy from {formatDay(lastPrescription.finishedAt)}
            </Button>
          )
        }
      >
        <Box sx={{ display: 'grid', gap: 1.5 }}>
          <AllergyAlert allergies={allergies} checked={allergiesChecked} />
          <PrescriptionEditor medicines={medicines} onChange={setMedicines} showMissing={checkedFor !== null && unnamed} />
          <PrescriptionWarnings warnings={warnings} reason={reason} onReason={setReason} isMissing={checkedFor === 'finish' && !isSafe} />
        </Box>
      </Panel>

      <Panel title="Next visit">
        <DateField
          label="Come back on"
          value={values.followUpOn}
          onChange={(day) => setValues((current) => ({ ...current, followUpOn: day }))}
          min={hospitalDay()}
          helperText="Optional. The front desk sees this date."
        />
      </Panel>

      {save.isError && <Alert severity="error">{save.error.message}</Alert>}
      {save.isSuccess && !hasChanges && <Alert severity="success">{save.data.message}</Alert>}
      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
        <Button variant="contained" size="large" onClick={askToFinish} disabled={save.isPending}>
          Finish visit
        </Button>
        <Button variant="outlined" color="inherit" size="large" onClick={() => submit(false)} loading={save.isPending && !finishing} disabled={!hasChanges}>
          Save draft
        </Button>
      </Box>

      <Dialog open={finishing} onClose={() => setFinishing(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Finish this visit?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            The notes and prescription are locked. You can print the prescription, and add notes later.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button color="inherit" onClick={() => setFinishing(false)} disabled={save.isPending}>
            Keep writing
          </Button>
          <Button variant="contained" onClick={() => submit(true)} loading={save.isPending}>
            Finish visit
          </Button>
        </DialogActions>
      </Dialog>

      <UnsavedGuard hasChanges={hasChanges} />
    </Box>
  )
}

export default ConsultationForm
