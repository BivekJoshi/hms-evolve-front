import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import PageLoader from '../components/common/PageLoader.jsx'
import StatusChip from '../components/common/StatusChip.jsx'
import { HOSPITAL_STATUS } from '../constants/kyb.js'
import { MODULES } from '../constants/landing.js'
import { BILLING_CYCLES } from '../constants/plans.js'
import { useAuth } from '../hooks/useAuth.js'
import { useHospitalOverview } from '../hooks/useKyb.js'
import { tokens } from '../theme/tokens.js'
import { formatDate } from '../utils/format.js'

/** Home for a verified hospital. The modules arrive here as they are built. */
function DashboardPage() {
  const { can } = useAuth()
  const { data, isPending, error } = useHospitalOverview()

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { hospital, staffCount } = data

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mb: 4 }}>
        <Box>
          <Typography variant="overline" component="p" color="primary" sx={{ mb: 1 }}>
            Dashboard
          </Typography>
          <Typography variant="h1" sx={{ fontSize: { xs: '2.5rem', md: '3.25rem' } }}>
            {hospital.name}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Verified on {formatDate(hospital.activatedAt)} · {staffCount} staff{' '}
            {staffCount === 1 ? 'account' : 'accounts'}
            {hospital.plan &&
              ` · ${hospital.plan.name} plan, billed ${BILLING_CYCLES[hospital.billingCycle].label.toLowerCase()}`}
          </Typography>
        </Box>
        <StatusChip status={hospital.status} meta={HOSPITAL_STATUS} />
      </Box>

      <Paper variant="outlined" sx={{ p: { xs: 2.5, md: 4 }, borderColor: tokens.line, borderRadius: 3 }}>
        <Typography variant="h2" sx={{ fontSize: '1.9rem', mb: 0.75 }}>
          Modules
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Your hospital is set up. Each module opens here as it is released.
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 2 }}>
          {MODULES.map(({ icon: Icon, title, text, to, permission }) => (
            <Box key={title} sx={{ p: 2.5, border: `1px solid ${tokens.line}`, borderRadius: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                <Icon sx={{ color: 'primary.main' }} aria-hidden />
                {!to && <Chip size="small" label="Coming soon" variant="outlined" />}
                {to && can(permission) && (
                  <Button size="small" variant="outlined" component={RouterLink} to={to} aria-label={`Open ${title}`}>
                    Open
                  </Button>
                )}
              </Box>
              <Typography variant="h3" sx={{ mb: 0.5 }}>
                {title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {text}
              </Typography>
            </Box>
          ))}
        </Box>
      </Paper>
    </Box>
  )
}

export default DashboardPage
