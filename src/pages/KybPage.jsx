import { Navigate } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import PageHeader from '../components/common/PageHeader.jsx'
import PageLoader from '../components/common/PageLoader.jsx'
import StatusChip from '../components/common/StatusChip.jsx'
import KybStatusBanner from '../components/kyb/KybStatusBanner.jsx'
import KybSummary from '../components/kyb/KybSummary.jsx'
import KybWizard from '../components/kyb/KybWizard.jsx'
import { kybDocumentUrl } from '../api/kyb.js'
import { KYB_STATUS } from '../constants/kyb.js'
import { ROUTES } from '../constants/routes.js'
import { useAuth } from '../hooks/useAuth.js'
import { useKyb } from '../hooks/useKyb.js'
import { tokens } from '../theme/tokens.js'

function KybPage() {
  const { hospital, can } = useAuth()
  const isAdmin = can('kyb:manage')
  const { data: kyb, isPending, error } = useKyb({ enabled: isAdmin })

  // Once the hospital is verified only its admin has anything to see here.
  if (!isAdmin && hospital?.status === 'ACTIVE') return <Navigate to={ROUTES.DASHBOARD} replace />

  return (
    <Box>
      <PageHeader
        title={hospital?.status === 'ACTIVE' ? 'Verification' : 'Verify your hospital'}
        status={kyb && <StatusChip status={kyb.status} meta={KYB_STATUS} />}
        description={hospital?.status === 'ACTIVE' ? 'The details and documents your hospital was verified with.' : 'We check these details before your team can use HMS Evolve.'}
      />

      {!isAdmin && (
        <Alert severity="info">
          Your hospital admin is completing verification. You can use HMS Evolve once it is approved.
        </Alert>
      )}
      {isAdmin && isPending && <PageLoader />}
      {isAdmin && error && <Alert severity="error">{error.message}</Alert>}

      {kyb && (
        <>
          <KybStatusBanner kyb={kyb} />
          {kyb.canEdit ? (
            <KybWizard kyb={kyb} />
          ) : (
            <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderColor: tokens.line }}>
              <KybSummary kyb={kyb} documentUrl={kybDocumentUrl} />
            </Paper>
          )}
        </>
      )}
    </Box>
  )
}

export default KybPage
