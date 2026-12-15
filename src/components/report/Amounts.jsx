import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

/** Amounts under each other: `[label, amount, strong?]`, the total last. Money out has a minus. */
function Amounts({ rows }) {
  return (
    <Box component="dl" sx={{ m: 0 }}>
      {rows.filter(Boolean).map(([label, amount, strong]) => (
        <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 1, borderTop: `1px solid ${tokens.line}` }}>
          <Typography component="dt" sx={{ fontWeight: strong ? 700 : 400 }}>{label}</Typography>
          <Typography component="dd" sx={{ m: 0, fontWeight: strong ? 700 : 600, whiteSpace: 'nowrap' }}>
            {amount < 0 && '− '}
            {formatMoney(Math.abs(amount))}
          </Typography>
        </Box>
      ))}
    </Box>
  )
}

export default Amounts
