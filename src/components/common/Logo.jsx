import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { fonts, tokens } from '../../theme/tokens.js'

// Mark: four beds on a ward board, one free.
// `compact` fades the name out, leaving the mark (the collapsed sidebar).
function Logo({ inverted = false, compact = false }) {
  const bedColor = inverted ? '#FFFFFF' : tokens.ink
  const freeColor = inverted ? tokens.chart : tokens.ward // the brand green sinks into a dark panel

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
      <Box
        aria-hidden
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 9px)',
          gap: '3px',
        }}
      >
        {[bedColor, bedColor, freeColor, bedColor].map((color, index) => (
          <Box key={index} sx={{ width: 9, height: 9, borderRadius: '2px', bgcolor: color }} />
        ))}
      </Box>
      <Typography
        component="span"
        sx={{
          fontFamily: fonts.display,
          fontStretch: '78%',
          fontWeight: 700,
          fontSize: '1.4rem',
          letterSpacing: '-0.01em',
          color: inverted ? '#FFFFFF' : tokens.ink,
          whiteSpace: 'nowrap',
          opacity: compact ? 0 : 1,
          transition: 'opacity 150ms ease',
        }}
      >
        HMS Evolve
      </Typography>
    </Box>
  )
}

export default Logo
