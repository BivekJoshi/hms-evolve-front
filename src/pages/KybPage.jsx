import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import PageLoader from '../components/common/PageLoader.jsx'
import StatusChip from '../components/common/StatusChip.jsx'
import KybStatusBanner from '../components/kyb/KybStatusBanner.jsx'
import KybSummary from '../components/kyb/KybSummary.jsx'
import KybWizard from '../components/kyb/KybWizard.jsx'
import { kybDocumentUrl } from '../api/kyb.js'
import { KYB_STATUS } from '../constants/kyb.js'
import { useAuth } from '../hooks/useAuth.js'
import { useKyb } from '../hooks/useKyb.js'
import { tokens } from '../theme/tokens.js'

function KybPage() {
  const { user, hospital } = useAuth()
  const isAdmin = user.role === 'ADMIN'
  const { data: kyb, isPending, error } = useKyb({ enabled: isAdmin })

  return (
    <Box sx={{ maxWidth: 920, mx: 'auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="overline" component="p" color="primary" sx={{ mb: 1 }}>
            Hospital verification
          </Typography>
          <Typography variant="h1" sx={{ fontSize: { xs: '2.5rem', md: '3.25rem' } }}>
            Verify your hospital
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            {hospital?.name}. We check these details before your team can use HMS Evolve.
          </Typography>
        </Box>
        {kyb && <StatusChip status={kyb.status} meta={KYB_STATUS} />}
      </Box>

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
            <Paper variant="outlined" sx={{ p: { xs: 2.5, md: 4 }, borderColor: tokens.line, borderRadius: 3 }}>
              <KybSummary kyb={kyb} documentUrl={kybDocumentUrl} />
            </Paper>
          )}
        </>
      )}
    </Box>
  )
}

export default KybPage
