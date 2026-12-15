import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

/** A page's title, one line on what it is for, and its main button (`action`). */
function PageHeader({ title, description, action }) {
  return (
    <Box
      sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mb: 3 }}
    >
      <Box>
        <Typography variant="h1" sx={{ fontSize: { xs: '2.5rem', md: '3.25rem' } }}>
          {title}
        </Typography>
        {description && (
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            {description}
          </Typography>
        )}
      </Box>
      {action}
    </Box>
  )
}

export default PageHeader
