import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { useForgotPassword } from '../hooks/useAuth.js'

/** The answer is the same whether or not the address has an account, so the wording stays the server's. */
function ForgotPasswordForm() {
  const [email, setEmail] = useState('')
  const request = useForgotPassword()

  if (request.isSuccess) return <Alert severity="success">{request.data.message}</Alert>

  const handleSubmit = (event) => {
    event.preventDefault()
    request.mutate(email.trim())
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <TextField
        type="email"
        name="email"
        label="Email"
        autoComplete="username"
        required
        fullWidth
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      {request.isError && <Alert severity="error">{request.error.message}</Alert>}
      <Button type="submit" variant="contained" size="large" fullWidth loading={request.isPending}>
        Send reset link
      </Button>
    </Box>
  )
}

export default ForgotPasswordForm
