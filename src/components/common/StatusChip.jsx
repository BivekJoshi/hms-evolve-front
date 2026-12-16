import Box from '@mui/material/Box'
import { tones } from '../../theme/tokens.js'

/**
 * A status: a tinted label with a square beside it, like a bed on the logo's board.
 * `meta` maps each status to `{ label, color }` (constants/kyb.js).
 */
function StatusChip({ status, meta }) {
  const { label, color } = meta[status] ?? { label: status, color: 'default' }
  const tone = tones[color] ?? tones.default
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        height: 24,
        px: 1,
        borderRadius: '6px',
        bgcolor: tone.tint,
        color: tone.ink,
        fontFamily: 'fontFamily',
        fontSize: '0.78125rem',
        fontWeight: 600,
        lineHeight: 1,
        letterSpacing: 0,
        whiteSpace: 'nowrap',
      }}
    >
      <Box component="span" aria-hidden sx={{ width: 7, height: 7, flexShrink: 0, borderRadius: '2px', bgcolor: tone.solid }} />
      {label}
    </Box>
  )
}

export default StatusChip
