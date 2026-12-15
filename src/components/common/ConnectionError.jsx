import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'

/** Full screen: the session could not be checked, so there is no telling yet what to show. */
function ConnectionError({ message, onRetry }) {
  const [retrying, setRetrying] = useState(false)

  const handleRetry = async () => {
    setRetrying(true)
    await onRetry()
    setRetrying(false)
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', px: 2 }}>
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={handleRetry} loading={retrying}>
            Try again
          </Button>
        }
      >
        {message}
      </Alert>
    </Box>
  )
}

export default ConnectionError
