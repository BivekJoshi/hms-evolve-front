import { Link as RouterLink, useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import ArrowBack from '@mui/icons-material/ArrowBack'
import KybDecision from '../../components/admin/KybDecision.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import KybSummary from '../../components/kyb/KybSummary.jsx'
import { platformDocumentUrl } from '../../api/platform.js'
import { KYB_STATUS } from '../../constants/kyb.js'
import { ROUTES } from '../../constants/routes.js'
import { useKybReview } from '../../hooks/usePlatformKyb.js'
import { tokens } from '../../theme/tokens.js'
import { formatDateTime } from '../../utils/format.js'

function KybReviewPage() {
  const { hospitalId } = useParams()
  const { data: kyb, isPending, error } = useKybReview(hospitalId)

  return (
    <Box>
      <Button component={RouterLink} to={ROUTES.ADMIN_KYB} startIcon={<ArrowBack />} color="inherit" sx={{ mb: 2, ml: -1 }}>
        All verifications
      </Button>

      {isPending && <PageLoader />}
      {error && <Alert severity="error">{error.message}</Alert>}

      {kyb && (
        <>
          <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mb: 3 }}>
            <Box>
              <Typography variant="overline" component="p" color="primary" sx={{ mb: 1 }}>
                Hospital verification
              </Typography>
              <Typography variant="h1" sx={{ fontSize: { xs: '2.5rem', md: '3.25rem' } }}>
                {kyb.hospital.name}
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                {kyb.submittedAt ? `Submitted ${formatDateTime(kyb.submittedAt)}` : 'Not submitted yet'}
                {kyb.hospital.users[0] && ` · Admin: ${kyb.hospital.users[0].name} (${kyb.hospital.users[0].email})`}
              </Typography>
            </Box>
            <StatusChip status={kyb.status} meta={KYB_STATUS} />
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 2fr) minmax(260px, 1fr)' }, gap: 3, alignItems: 'start' }}>
            <Paper variant="outlined" sx={{ p: { xs: 2.5, md: 4 }, borderColor: tokens.line, borderRadius: 3 }}>
              <KybSummary kyb={kyb} documentUrl={platformDocumentUrl} />
            </Paper>
            <KybDecision kyb={kyb} />
          </Box>
        </>
      )}
    </Box>
  )
}

export default KybReviewPage
