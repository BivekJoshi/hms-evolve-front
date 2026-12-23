import Box from '@mui/material/Box'
import { lookStyles } from './palette.js'
import { tokens } from './tokens.js'

/**
 * A part of the screen with a look of its own, whatever the rest of the app has: `colors`
 * as `{ color, accent }`, light or dark, or ready-made `styles` from palette.js.
 */
function Look({ colors, isDark, styles = lookStyles(colors, isDark), sx, children }) {
  return <Box sx={{ ...styles, bgcolor: tokens.linen, color: tokens.ink, ...sx }}>{children}</Box>
}

export default Look
