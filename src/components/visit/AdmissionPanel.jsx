import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { BED_REQUEST_FIELDS, describeBed } from '../../constants/admission.js'
import { admissionPath } from '../../constants/routes.js'

/** Whether the patient stays in the hospital. The doctor asks for a bed here; the front desk finds one. */
function AdmissionPanel({ id, admission, canAsk, ask }) {
  const [asking, setAsking] = useState(false)

  return (
    <Panel
      title="Hospital stay"
      action={
        canAsk &&
        !admission && (
          <Button
            size="small"
            variant="outlined"
            onClick={() => {
              ask.reset()
              setAsking(true)
            }}
          >
            Ask for a bed
          </Button>
        )
      }
    >
      {!admission && <Typography color="textSecondary">Not admitted.</Typography>}
      {admission?.status === 'REQUESTED' && <Typography>You asked for a bed. The front desk is finding one.</Typography>}
      {admission?.status === 'ADMITTED' && (
        <>
          <Typography sx={{ mb: 1 }}>Admitted: {describeBed(admission)}</Typography>
          <Button size="small" variant="contained" component={RouterLink} to={admissionPath(admission.id)}>
            Open stay
          </Button>
        </>
      )}
      {asking && (
        <FormDialog
          title="Ask for a bed?"
          text="The front desk gives the patient a bed and takes a deposit. Save your notes first, so the ward can see what you prescribed."
          fields={BED_REQUEST_FIELDS}
          initialValues={{ urgency: 'ROUTINE' }}
          mutation={ask}
          toPayload={({ expectedDays, ...values }) => ({ id, ...values, ...(expectedDays && { expectedDays: Number(expectedDays) }) })}
          submitLabel="Ask for a bed"
          onClose={() => setAsking(false)}
          onSaved={() => setAsking(false)}
        />
      )}
    </Panel>
  )
}

export default AdmissionPanel
