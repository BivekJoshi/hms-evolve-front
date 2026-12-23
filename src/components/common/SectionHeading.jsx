import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

function SectionHeading({ title, description, sx }) {
  return (
    <Box sx={{ maxWidth: 620, ...sx }}>
      <Typography variant="h2">{title}</Typography>
      {description && (
        <Typography variant="body1" color="textSecondary" sx={{ mt: 2.5, maxWidth: 520 }}>
          {description}
        </Typography>
      )}
    </Box>
  )
}

export default SectionHeading
