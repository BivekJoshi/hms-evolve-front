import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'

function PageLoader({ fullScreen = false }) {
  return (
    <Box
      sx={{
        display: 'grid',
        placeItems: 'center',
        minHeight: fullScreen ? '100vh' : 320,
      }}
    >
      <CircularProgress aria-label="Loading" />
    </Box>
  )
}

export default PageLoader
