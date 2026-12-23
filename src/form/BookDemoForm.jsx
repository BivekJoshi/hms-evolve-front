import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useRequestDemo } from '../hooks/useDemoRequests.js'
import { tokens } from '../theme/tokens.js'

function BookDemoForm() {
  const [email, setEmail] = useState('')
  const request = useRequestDemo()

  const handleSubmit = (event) => {
    event.preventDefault()
    request.mutate(email.trim())
  }

  if (request.isSuccess) {
    return (
      <Box role="status" sx={{ p: 3, borderRadius: 3, bgcolor: tokens.mist }}>
        <Typography variant="h3" sx={{ mb: 0.5 }}>
          Demo requested
        </Typography>
        <Typography variant="body2" color="textSecondary">
          We'll email {request.variables} to arrange a time.
        </Typography>
      </Box>
    )
  }

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, flexWrap: { sm: 'wrap' }, gap: 1.5 }}
    >
      {request.isError && <Alert severity="error" sx={{ width: '100%' }}>{request.error.message}</Alert>}
      <TextField
        type="email"
        name="email"
        label="Work email"
        required
        fullWidth
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        size="medium"
        sx={{ flex: { sm: 1 } }}
      />
      <Button
        type="submit"
        variant="contained"
        size="large"
        loading={request.isPending}
        sx={{ flexShrink: 0, minHeight: 56 }}
      >
        Book a demo
      </Button>
    </Box>
  )
}

export default BookDemoForm
