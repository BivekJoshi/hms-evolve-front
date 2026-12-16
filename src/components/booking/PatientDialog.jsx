import Button from '@mui/material/Button'
import FormDialog from '../../form/FormDialog.jsx'
import { PATIENT_FIELDS } from '../../constants/booking.js'
import { useCreatePatient, useUpdatePatient } from '../../hooks/usePatients.js'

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
      toPayload={(values) => (id ? { id, ...values } : values)}
      submitLabel={patient ? 'Save changes' : 'Register patient'}
      onClose={onClose}
      onSaved={onSaved}
      errorAction={(error) =>
        // While editing, the other patient is someone else: there is nothing to go on with.
        !id &&
        error.code === 'PATIENT_EXISTS' && (
          <Button color="inherit" size="small" onClick={() => onSaved({ patient: error.data.patient })}>
            Use this patient
          </Button>
        )
      }
    />
  )
}

export default PatientDialog
