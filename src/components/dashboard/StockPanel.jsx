import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { medicinePath, ROUTES } from '../../constants/routes.js'
import { useStockAlerts } from '../../hooks/usePharmacy.js'
import { tokens } from '../../theme/tokens.js'
import { formatDay } from '../../utils/hospitalTime.js'

const SHOWN = 6

const ALERTS = {
  OUT: { label: 'None left', color: 'error' },
  EXPIRED: { label: 'Expired', color: 'error' },
  LOW: { label: 'Running low', color: 'warning' },
  EXPIRING: { label: 'Expires soon', color: 'warning' },
}

const nameOf = ({ name, strength }) => [name, strength].filter(Boolean).join(' ')

/** What needs ordering or taking off the shelf, the worst first. */
function readAlerts({ low, expiring }) {
  return [
    ...low.map((medicine) => ({
      key: `low-${medicine.id}`,
      id: medicine.id,
      name: nameOf(medicine),
      kind: medicine.available > 0 ? 'LOW' : 'OUT',
      text: medicine.available > 0 ? `${medicine.available} in stock` : 'Order more',
    })),
    ...expiring.map((batch) => ({
      key: `batch-${batch.id}`,
      id: batch.medicine.id,
      name: nameOf(batch.medicine),
      kind: batch.isExpired ? 'EXPIRED' : 'EXPIRING',
      text: `${batch.quantity} on ${formatDay(batch.expiresOn)}`,
    })),
  ].sort((a, b) => Object.keys(ALERTS).indexOf(a.kind) - Object.keys(ALERTS).indexOf(b.kind))
}

function StockPanel() {
  const { data, isPending, error } = useStockAlerts()
  const alerts = data ? readAlerts(data) : []

  return (
    <Panel
      title="Medicine stock"
      action={
        <Button size="small" component={RouterLink} to={ROUTES.MEDICINES} aria-label="Open Medicines">
          {alerts.length > SHOWN ? `See all ${alerts.length}` : 'Open list'}
        </Button>
      }
    >
      {isPending && <Skeleton variant="rounded" height={120} />}
      {error && <Alert severity="error">{error.message}</Alert>}
      {data && alerts.length === 0 && <Typography variant="body2" color="textSecondary">Nothing is running low or about to expire.</Typography>}
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {alerts.slice(0, SHOWN).map(({ key, id, name, kind, text }) => (
          <Box key={key} component="li" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, py: 1, borderTop: `1px solid ${tokens.lineSoft}` }}>
            <Box sx={{ minWidth: 0 }}>
              <Link component={RouterLink} to={medicinePath(id)} color="textPrimary" underline="hover" noWrap sx={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
                {name}
              </Link>
              <Typography color="textSecondary" sx={{ fontSize: '0.8125rem', lineHeight: 1.45 }}>{text}</Typography>
            </Box>
            <StatusChip status={kind} meta={ALERTS} />
          </Box>
        ))}
      </Box>
    </Panel>
  )
}

export default StockPanel
