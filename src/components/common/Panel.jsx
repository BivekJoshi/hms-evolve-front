import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { tokens } from '../../theme/tokens.js'

/**
 * A titled card. `note` is a few words under the title, `action` sits beside it.
 * `flush` takes the space around the contents away, for lists that run edge to edge.
 */
function Panel({ title, note, action, flush = false, children }) {
  const gutter = { xs: 2, md: 2.5 }
  return (
    <Paper variant="outlined" component="section" sx={{ borderColor: tokens.line, overflow: flush ? 'hidden' : undefined }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 1.5, rowGap: 0.5, px: gutter, pt: 1.75, pb: 1.25, minHeight: 60 }}>
        <Box sx={{ flex: '1 1 150px', minWidth: 0 }}>
          <Typography variant="h3" component="h2">
            {title}
          </Typography>
          {note && <Typography variant="body2" color="textSecondary">{note}</Typography>}
        </Box>
        {/* A plain text button lines its words up with the card's edge, not its invisible padding. */}
        {action && <Box sx={{ flexShrink: 0, maxWidth: '100%', ml: 'auto', '& > .MuiButton-text': { mr: -1.5 } }}>{action}</Box>}
      </Box>
      <Box sx={flush ? undefined : { px: gutter, pb: gutter }}>{children}</Box>
    </Paper>
  )
}

export default Panel
