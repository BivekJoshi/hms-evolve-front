import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { DEPOSIT_POTS } from '../../constants/billing.js'
import { formatMoney } from '../../utils/format.js'

/** What the hospital holds: `{ TREATMENT, MEDICINE }`. */
function DepositBalances({ deposit }) {
  return (
    <Box component="dl" sx={{ m: 0, display: 'flex', flexWrap: 'wrap', columnGap: 4, rowGap: 1.5 }}>
      {Object.entries(DEPOSIT_POTS).map(([pot, label]) => (
        <Box key={pot}>
          <Typography component="dt" variant="body2" color="text.secondary">{label}</Typography>
          <Typography component="dd" sx={{ m: 0, fontWeight: 700, fontSize: '1.3rem' }}>{formatMoney(deposit[pot])}</Typography>
        </Box>
      ))}
    </Box>
  )
}

export default DepositBalances
