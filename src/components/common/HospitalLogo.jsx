import Box from '@mui/material/Box'
import { logoUrl } from '../../api/letterhead.js'

/** The hospital's logo, if it has one. `at` is the hospital's `logoAt`. The name always stands beside it, so it needs no words of its own. */
function HospitalLogo({ at, height, maxWidth, sx }) {
  if (!at) return null
  // Asks as our own page: the API refuses to be shown on others.
  return <Box component="img" crossOrigin="use-credentials" src={logoUrl(at)} alt="" sx={{ display: 'block', height, maxWidth, objectFit: 'contain', flexShrink: 0, ...sx }} />
}

export default HospitalLogo
