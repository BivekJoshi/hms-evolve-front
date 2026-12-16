import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { sayDays } from '../../constants/hr.js'
import { tokens } from '../../theme/tokens.js'

/** How many days of each kind are left this year. `onEdit(balance)` lets an admin change one person's. */
function LeaveBalances({ balances, onEdit }) {
  if (balances.length === 0) return <Typography color="textSecondary">No kinds of leave are set up yet.</Typography>
  return (
    <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
      {balances.map((balance, i) => (
        <Box component="li" key={balance.leaveTypeId} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.25, borderTop: i ? `1px solid ${tokens.line}` : 0 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 600 }}>{balance.name}{!balance.isPaid && ' (unpaid)'}</Typography>
            <Typography variant="body2" color="textSecondary">
              {[balance.allowed !== null && `${sayDays(balance.allowed)} this year`, `${balance.used} taken`, balance.asked > 0 && `${balance.asked} asked for`].filter(Boolean).join(' · ')}
            </Typography>
          </Box>
          <Typography sx={{ fontWeight: 700, whiteSpace: 'nowrap', color: balance.left < 0 ? 'error.main' : undefined }}>{balance.left === null ? 'No limit' : `${balance.left} left`}</Typography>
          {onEdit && <Button size="small" onClick={() => onEdit(balance)} aria-label={`Change the days of ${balance.name}`}>Change</Button>}
        </Box>
      ))}
    </Box>
  )
}

export default LeaveBalances
