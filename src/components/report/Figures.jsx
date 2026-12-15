import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { tokens } from '../../theme/tokens.js'

/** The main numbers of a report: `[{ label, value, note? }]`. */
function Figures({ items }) {
  return (
    <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 2 }}>
      {items.map(({ label, value, note }) => (
        <Paper key={label} variant="outlined" sx={{ px: 2.5, py: 2, borderColor: tokens.line, borderRadius: 3 }}>
          <Typography component="dt" variant="body2" color="text.secondary">{label}</Typography>
          <Typography component="dd" sx={{ m: 0, fontWeight: 700, fontSize: '1.3rem' }}>{value}</Typography>
          {note && <Typography component="dd" variant="body2" color="text.secondary" sx={{ m: 0 }}>{note}</Typography>}
        </Paper>
      ))}
    </Box>
  )
}

export default Figures
