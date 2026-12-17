import { useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import CorrectHospital from '../../components/admin/CorrectHospital.jsx'
import KybDecision from '../../components/admin/KybDecision.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import KybSummary from '../../components/kyb/KybSummary.jsx'
import { platformDocumentUrl } from '../../api/platform.js'
import { KYB_STATUS } from '../../constants/kyb.js'
import { useKybReview } from '../../hooks/usePlatformKyb.js'
import { tokens } from '../../theme/tokens.js'
import { formatDateTime } from '../../utils/format.js'

function KybReviewPage() {
  const { hospitalId } = useParams()
  const { data: kyb, isPending, error } = useKybReview(hospitalId)

  return (
    <Box>
      {isPending && <PageLoader />}
      {error && <Alert severity="error">{error.message}</Alert>}

      {kyb && (
        <>
          <PageHeader
            title={kyb.hospital.name}
            status={<StatusChip status={kyb.status} meta={KYB_STATUS} />}
            description={[
              kyb.submittedAt ? `Submitted ${formatDateTime(kyb.submittedAt)}` : 'Not submitted yet',
              kyb.hospital.users[0] && `Admin: ${kyb.hospital.users[0].name} (${kyb.hospital.users[0].email})`,
            ]
              .filter(Boolean)
              .join(' · ')}
            action={kyb.status === 'APPROVED' && <CorrectHospital kyb={kyb} />}
          />

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 2fr) minmax(260px, 1fr)' }, gap: 2.5, alignItems: 'start' }}>
            <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderColor: tokens.line }}>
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
