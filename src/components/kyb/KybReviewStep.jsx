import Alert from '@mui/material/Alert'
import AlertTitle from '@mui/material/AlertTitle'
import Box from '@mui/material/Box'
import KybSummary from './KybSummary.jsx'
import { kybDocumentUrl } from '../../api/kyb.js'
import { USES_ADDRESSES } from '../../config/env.js'

/** Everything entered so far, what still blocks submission, and what becomes public. */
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
      {USES_ADDRESSES && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Once we have verified your hospital, its web page opens at {window.location.host}. It shows the name “{kyb.hospitalName}”, what kind of hospital it is, {kyb.hospitalPhone ? `its address and the phone number ${kyb.hospitalPhone}` : 'and its address'}. Check the name well: only we can change it afterwards. From then on your departments come as you add them, and you can write your own words on the page, choose another address for it, change the phone number under Letterhead, or take the page offline.
        </Alert>
      )}
      <KybSummary kyb={kyb} documentUrl={kybDocumentUrl} onEditStep={onEditStep} />
    </Box>
  )
}

export default KybReviewStep
