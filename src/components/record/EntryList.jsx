import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { tokens } from '../../theme/tokens.js'

/**
 * Entries of a record, one under another. Each has a `title`, and may have a `chip`
 * beside it, `lines` of details, who wrote it (`by`), and an `action` on the right, or
 * below where that would leave no room for the text.
 * `isPast` ones step back.
 */
function EntryList({ items, empty }) {
  if (items.length === 0) return <Typography color="textSecondary">{empty}</Typography>
  return (
    <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
      {items.map(({ id, title, chip, lines = [], by, action, isPast = false, children }) => (
        <Box component="li" key={id} sx={{ py: 1.25, '&:not(:first-of-type)': { borderTop: `1px solid ${tokens.lineSoft}` }, '&:first-of-type': { pt: 0 }, '&:last-of-type': { pb: 0 } }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', columnGap: 1.5, rowGap: 1 }}>
            <Box sx={{ flex: '1 1 170px', minWidth: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 1, rowGap: 0.5 }}>
                <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere', color: isPast ? 'text.secondary' : 'text.primary' }}>{title}</Typography>
                {chip}
              </Box>
              {lines.filter(Boolean).map((line) => (
                <Typography key={line} variant="body2" sx={{ overflowWrap: 'anywhere', whiteSpace: 'pre-line', color: isPast ? 'text.secondary' : 'text.primary' }}>{line}</Typography>
              ))}
              {by && <Typography variant="body2" color="textSecondary">{by}</Typography>}
            </Box>
            {action && <Box sx={{ flexShrink: 0, maxWidth: '100%', display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 0.5, mt: -0.5 }}>{action}</Box>}
          </Box>
          {children}
        </Box>
      ))}
    </Box>
  )
}

export default EntryList
