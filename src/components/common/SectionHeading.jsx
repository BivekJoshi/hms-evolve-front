import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

function SectionHeading({ eyebrow, title, description, inverted = false, sx }) {
  return (
    <Box sx={{ maxWidth: 640, mb: { xs: 5, md: 7 }, ...sx }}>
      <Typography
        variant="overline"
        component="p"
        sx={{ mb: 1.5, color: inverted ? 'rgba(255,255,255,0.7)' : 'primary.main' }}
      >
        {eyebrow}
      </Typography>
      <Typography variant="h2" sx={{ mb: description ? 2 : 0, color: inverted ? '#FFFFFF' : 'text.primary' }}>
        {title}
      </Typography>
      {description && (
        <Typography variant="body1" sx={{ color: inverted ? 'rgba(255,255,255,0.78)' : 'text.secondary' }}>
          {description}
        </Typography>
      )}
    </Box>
  )
}

export default SectionHeading
