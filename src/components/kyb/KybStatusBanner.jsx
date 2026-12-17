import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import AlertTitle from '@mui/material/AlertTitle'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import { USES_ADDRESSES } from '../../config/env.js'
import { ROUTES } from '../../constants/routes.js'
import { formatDate } from '../../utils/format.js'

/** Where the verification stands, and what the hospital admin should do next. */
function KybStatusBanner({ kyb }) {
  if (kyb.status === 'REJECTED') {
    return (
      <Alert severity="warning" sx={{ mb: 3 }}>
        <AlertTitle>Changes requested</AlertTitle>
        {kyb.rejectionReason}
        <br />
        Update the details or documents, then submit again.
      </Alert>
    )
  }

  if (kyb.status === 'SUBMITTED') {
    return (
      <Alert severity="info" sx={{ mb: 3 }}>
        <AlertTitle>Under review</AlertTitle>
        Submitted on {formatDate(kyb.submittedAt)}. We are checking your details and documents and
        will let you know the outcome. You can't make changes while it is under review.
      </Alert>
    )
  }

  if (kyb.status === 'APPROVED') {
    return (
      <Alert
        severity="success"
        sx={{ mb: 3 }}
        action={
          <Button component={RouterLink} to={ROUTES.DASHBOARD} color="inherit" size="small">
            Go to dashboard
          </Button>
        }
      >
        <AlertTitle>Your hospital is verified</AlertTitle>
        Approved on {formatDate(kyb.reviewedAt)}.
        {USES_ADDRESSES && <> Your web page is at <Link component={RouterLink} to={ROUTES.HOME} color="inherit">{window.location.host}</Link>.</>}
      </Alert>
    )
  }

  return null
}

export default KybStatusBanner
