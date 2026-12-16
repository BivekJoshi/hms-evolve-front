import Alert from '@mui/material/Alert'

/** Shown wherever medicines are chosen. Silent only when the patient was asked and has none. */
function AllergyAlert({ allergies, checked }) {
  if (allergies.length) {
    return (
      <Alert severity="error" variant="filled">
        Allergic to {allergies.map(({ substance, reaction, isSevere }) => { const detail = [reaction, isSevere && 'life-threatening'].filter(Boolean).join(', '); return detail ? `${substance} (${detail})` : substance }).join(', ')}
      </Alert>
    )
  }
  return checked ? null : <Alert severity="warning">Nobody has asked this patient about allergies yet.</Alert>
}

export default AllergyAlert
