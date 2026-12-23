import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { ledgerPath } from '../../constants/routes.js'
import { tokens } from '../../theme/tokens.js'
import { signedMoney } from '../../utils/format.js'

/**
 * Part of a statement: accounts with one or more amounts each, then its total.
 * `headings` name the amounts. A row is `{ name, id?, amounts }`; with an `id` its
 * name opens the account. On paper it is the same table without colours.
 */
function StatementTable({ title, headings, rows, total, isLast = false }) {
  const cell = { py: 0.875, px: 0, textAlign: 'left', verticalAlign: 'top', borderTop: `1px solid ${tokens.line}`, fontWeight: 400 }
  const number = { ...cell, pl: 2, width: 160, textAlign: 'right', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }
  const strong = { fontWeight: 700, borderTop: `1px solid ${isLast ? tokens.ink : tokens.lineStrong}` }
  return (
    <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', breakInside: 'avoid', fontSize: '0.9375rem' }}>
      {(title || headings) && (
        <thead>
          <tr>
            <Box component="th" scope="col" sx={{ ...cell, borderTop: 0 }}>{title && <Typography component="span" variant="h3">{title}</Typography>}</Box>
            {(headings ?? []).map((heading, index) => (
              <Box component="th" scope="col" key={index} sx={{ ...number, borderTop: 0, whiteSpace: 'normal', verticalAlign: 'bottom', fontSize: '0.8125rem', fontWeight: 600, color: 'text.secondary' }}>{heading}</Box>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {rows.map((row) => (
          <tr key={row.id ?? row.name}>
            <Box component="th" scope="row" sx={cell}>{row.id ? <Link component={RouterLink} to={ledgerPath(row.id)} color="inherit" underline="hover">{row.name}</Link> : row.name}</Box>
            {row.amounts.map((amount, index) => (
              <Box component="td" key={index} sx={number}>{amount === null ? '' : signedMoney(amount)}</Box>
            ))}
          </tr>
        ))}
        {total && (
          <tr>
            <Box component="th" scope="row" sx={{ ...cell, ...strong }}>{total.name}</Box>
            {total.amounts.map((amount, index) => (
              <Box component="td" key={index} sx={{ ...number, ...strong }}>{signedMoney(amount)}</Box>
            ))}
          </tr>
        )}
      </tbody>
    </Box>
  )
}

export default StatementTable
