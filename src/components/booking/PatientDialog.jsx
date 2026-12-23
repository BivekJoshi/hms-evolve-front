import Button from '@mui/material/Button'
import FormDialog from '../../form/FormDialog.jsx'
import { MAYBE_SAME, PATIENT_FIELDS } from '../../constants/booking.js'
import { useCreatePatient, useUpdatePatient } from '../../hooks/usePatients.js'

/** Only what was changed, so that what a colleague changed meanwhile stays. */
const changes = (before, values) => Object.fromEntries(Object.entries(values).filter(([field, value]) => value !== String(before[field] ?? '')))

/** Register a patient, or edit one (`patient`). `onSaved` receives `{ patient }`. */
function PatientDialog({ patient, onClose, onSaved }) {
  const create = useCreatePatient()
  const update = useUpdatePatient()
  const id = patient?.id

  return (
    <FormDialog
      title={patient ? `Edit ${patient.name}` : 'Register a patient'}
      fields={PATIENT_FIELDS}
      initialValues={patient}
      mutation={patient ? update : create}
      toPayload={(values) => (patient ? { id, ...changes(patient, values) } : values)}
      submitLabel={patient ? 'Save changes' : 'Register patient'}
      onClose={onClose}
      onSaved={onSaved}
      errorAction={({ code, data }, sendAgain) =>
        data?.patient && (
          <>
            {/* While editing, the other patient is someone else: there is nothing to go on with. */}
            {!id && <Button color="inherit" size="small" onClick={() => onSaved({ patient: data.patient })}>Use this patient</Button>}
            {MAYBE_SAME.includes(code) && <Button color="inherit" size="small" onClick={() => sendAgain({ anyway: [code] })}>{id ? 'Save anyway' : 'Register anyway'}</Button>}
          </>
        )
      }
    />
  )
}

export default PatientDialog
