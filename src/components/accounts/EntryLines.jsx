import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import { ledgerPath } from '../../constants/routes.js'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'

const amount = { textAlign: 'right', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }

/** What an entry did: each account, with debits on the left and credits on the right. `isNarrow` fits it on a phone; a table scrolls instead. */
function EntryLines({ lines, withHeadings = false, isNarrow = false }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: isNarrow ? 'minmax(0, 1fr) 92px 92px' : 'minmax(150px, 1fr) 100px 100px', md: 'minmax(150px, 1fr) minmax(90px, 130px) minmax(90px, 130px)' }, columnGap: { xs: 1, md: 2 }, rowGap: 0.5, minWidth: isNarrow ? 0 : 380, ...(isNarrow && { fontSize: { xs: '0.8125rem', md: 'inherit' } }) }}>
      {withHeadings && (
        <>
          {['Account', 'Debit', 'Credit'].map((label, index) => (
            <Box key={label} sx={{ ...(index && amount), fontSize: '0.8125rem', fontWeight: 600, color: 'text.secondary', pb: 0.75, borderBottom: `1px solid ${tokens.line}` }}>{label}</Box>
          ))}
        </>
      )}
      {lines.map((line, index) => (
        <Box key={index} sx={{ display: 'contents' }}>
          <Box sx={{ minWidth: 0, pl: line.amount < 0 ? 2 : 0 }}>
            <Link component={RouterLink} to={ledgerPath(line.account.id)} color="inherit" underline="hover">{line.account.name}</Link>
          </Box>
          <Box sx={amount}>{line.amount > 0 && formatMoney(line.amount)}</Box>
          <Box sx={amount}>{line.amount < 0 && formatMoney(-line.amount)}</Box>
        </Box>
      ))}
    </Box>
  )
}

export default EntryLines
