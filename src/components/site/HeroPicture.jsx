import Box from '@mui/material/Box'
import HospitalDrawing from './HospitalDrawing.jsx'

/** The hospital's picture at the top of its page or, until it has one, a drawing in its colours. `sx` says how large; the rest is for the drawing. */
function HeroPicture({ cover, sx, ...drawing }) {
  if (!cover) return <HospitalDrawing {...drawing} sx={sx} />
  return <Box component="img" crossOrigin="use-credentials" src={cover} alt="" sx={{ display: 'block', width: '100%', objectFit: 'cover', ...sx }} />
}

export default HeroPicture
