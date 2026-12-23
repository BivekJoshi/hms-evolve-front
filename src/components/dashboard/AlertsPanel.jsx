import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import { tokens } from '../../theme/tokens.js'
import { formatDay } from '../../utils/hospitalTime.js'

const SHOWN = 6

const ALERTS = {
  OUT: { label: 'None left', color: 'error' },
  EXPIRED: { label: 'Expired', color: 'error' },
  LOW: { label: 'Running low', color: 'warning' },
  EXPIRING: { label: 'Expires soon', color: 'warning' },
}

/** What needs ordering or taking off the shelf, the worst first. `low` are `{ id, name, left }`, `expiring` `{ id, thing, quantity, expiresOn, isExpired }`. */
function readAlerts({ low, expiring }) {
  return [
    ...low.map(({ id, name, left }) => ({ key: `low-${id}`, id, name, kind: left > 0 ? 'LOW' : 'OUT', text: left > 0 ? `${left} in stock` : 'Order more' })),
    ...expiring.map(({ id, thing, quantity, expiresOn, isExpired }) => ({ key: `batch-${id}`, id: thing.id, name: thing.name, kind: isExpired ? 'EXPIRED' : 'EXPIRING', text: `${quantity} on ${formatDay(expiresOn)}` })),
  ].sort((a, b) => Object.keys(ALERTS).indexOf(a.kind) - Object.keys(ALERTS).indexOf(b.kind))
}

/** What is running low or about to expire, of the pharmacy or the store. `data` is there once it is read; `to` is the whole list, `pathOf(id)` one thing. */
function AlertsPanel({ title, query, data, to, listName, pathOf }) {
  const alerts = data ? readAlerts(data) : []

  return (
    <Panel
      title={title}
      action={
        <Button size="small" component={RouterLink} to={to} aria-label={`Open ${listName}`}>
          {alerts.length > SHOWN ? `See all ${alerts.length}` : 'Open list'}
        </Button>
      }
    >
      {query.isPending && <Skeleton variant="rounded" height={120} />}
      {query.error && <Alert severity="error">{query.error.message}</Alert>}
      {data && alerts.length === 0 && <Typography variant="body2" color="textSecondary">Nothing is running low or about to expire.</Typography>}
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {alerts.slice(0, SHOWN).map(({ key, id, name, kind, text }) => (
          <Box key={key} component="li" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, py: 1, borderTop: `1px solid ${tokens.lineSoft}` }}>
            <Box sx={{ minWidth: 0 }}>
              <Link component={RouterLink} to={pathOf(id)} color="textPrimary" underline="hover" noWrap sx={{ display: 'block', fontSize: '0.875rem', fontWeight: 600 }}>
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

export default AlertsPanel
