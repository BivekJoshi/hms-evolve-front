import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { fonts, tokens } from '../../theme/tokens.js'

/** The hospital's logo and name, on its own address in place of ours. `logo` is the picture's address; on dark it gets a white ground. */
function HospitalMark({ name, logo, inverted = false, sx }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
      {logo && <Box component="img" crossOrigin="use-credentials" src={logo} alt="" sx={{ display: 'block', flexShrink: 0, height: 40, maxWidth: 120, objectFit: 'contain', borderRadius: '6px', bgcolor: tokens.plate, ...(inverted && { p: 0.5, bgcolor: '#FFFFFF' }) }} />}
      <Typography
        component="span"
        sx={{
          display: '-webkit-box',
          overflow: 'hidden',
          WebkitBoxOrient: 'vertical',
          WebkitLineClamp: 2,
          fontFamily: fonts.display,
          fontStretch: '80%',
          fontWeight: 700,
          fontSize: { xs: '1.15rem', sm: '1.35rem' },
          lineHeight: 1.1,
          letterSpacing: '-0.01em',
          color: inverted ? '#FFFFFF' : tokens.ink,
          ...sx,
        }}
      >
        {name}
      </Typography>
    </Box>
  )
}

export default HospitalMark
