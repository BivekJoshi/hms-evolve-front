import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { tokens } from '../../theme/tokens.js'

/**
 * Who a page is about, across its top: the name, where they stand, and `facts`,
 * `[label, value]` pairs always in the same place, so they can be checked against
 * the person at the desk. Empty ones are left out. `action` sits on the right, and a
 * patient's `photo` before it all.
 */
function RecordHeader({ name, status, facts, action, photo }) {
  return (
    <Paper
      variant="outlined"
      component="header"
      sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, px: { xs: 2, md: 2.5 }, py: 2, mb: 2.5, borderColor: tokens.line, '@media print': { display: 'none' } }}
    >
      {photo}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 1.5, rowGap: 0.5, minWidth: 0 }}>
            <Typography variant="h1" sx={{ fontSize: '1.5rem', overflowWrap: 'anywhere' }}>
              {name}
            </Typography>
            {status}
          </Box>
          {action}
        </Box>
        <Box component="dl" sx={{ m: 0, mt: 1.5, display: 'flex', flexWrap: 'wrap', columnGap: 4, rowGap: 1.25 }}>
          {facts
            .filter((fact) => fact && fact[1])
            .map(([label, value]) => (
              <Box key={label} sx={{ minWidth: 0 }}>
                <Typography component="dt" sx={{ fontSize: '0.75rem', lineHeight: 1.4, color: 'text.secondary' }}>
                  {label}
                </Typography>
                <Typography component="dd" sx={{ m: 0, fontSize: '0.875rem', lineHeight: 1.5, fontWeight: 600, overflowWrap: 'anywhere' }}>
                  {value}
                </Typography>
              </Box>
            ))}
        </Box>
      </Box>
    </Paper>
  )
}

export default RecordHeader
