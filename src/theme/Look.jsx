import Box from '@mui/material/Box'
import { lookStyles } from './palette.js'
import { tokens } from './tokens.js'

/** A part of the screen with a look of its own: `colors` as `{ color, accent }`, light or dark, whatever the rest of the app has. */
function Look({ colors, isDark, sx, children }) {
  return <Box sx={{ ...lookStyles(colors, isDark), bgcolor: tokens.linen, color: tokens.ink, ...sx }}>{children}</Box>
}

export default Look
