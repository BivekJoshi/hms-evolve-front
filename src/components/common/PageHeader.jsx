import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

/** A page's title, where it stands (`status`), one line on what it is for, and its main button (`action`). */
function PageHeader({ title, status, description, action }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 2,
        mb: 2.5,
        minHeight: 44, // as tall as its button, so titles don't move from page to page
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 1.5, rowGap: 0.5 }}>
          <Typography variant="h1" sx={{ overflowWrap: 'anywhere' }}>
            {title}
          </Typography>
          {status}
        </Box>
        {description && (
          <Typography color="textSecondary" sx={{ mt: 0.5, maxWidth: 960 }}>
            {description}
          </Typography>
        )}
      </Box>
      {action && <Box sx={{ minWidth: 0, '@media print': { display: 'none' } }}>{action}</Box>}
    </Box>
  )
}

export default PageHeader
