import Alert from '@mui/material/Alert'
import AlertTitle from '@mui/material/AlertTitle'
import Box from '@mui/material/Box'
import KybSummary from './KybSummary.jsx'
import { kybDocumentUrl } from '../../api/kyb.js'

/** Everything entered so far, and what still blocks submission. */
function KybReviewStep({ kyb, onEditStep }) {
  const blockers = [...kyb.missing.map((item) => item.label), ...kyb.missingDocuments.map((item) => item.label)]

  return (
    <Box>
      {blockers.length > 0 ? (
        <Alert severity="warning" sx={{ mb: 3 }}>
          <AlertTitle>Complete these before submitting</AlertTitle>
          {blockers.join(', ')}
        </Alert>
      ) : (
        <Alert severity="success" sx={{ mb: 3 }}>
          Everything required is filled in. Check the details, then submit.
        </Alert>
      )}
      <KybSummary kyb={kyb} documentUrl={kybDocumentUrl} onEditStep={onEditStep} />
    </Box>
  )
}

export default KybReviewStep
