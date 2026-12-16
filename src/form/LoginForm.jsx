import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { useLogin } from '../hooks/useAuth.js'

/**
 * On success the session is stored and GuestRoute moves the user on. An account with
 * two-step sign-in answers with a ticket instead, which `onNeedsCode` gets.
 */
function LoginForm({ onNeedsCode }) {
  const [values, setValues] = useState({ email: '', password: '' })
  const login = useLogin()

  const handleChange = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    login.mutate({ email: values.email.trim(), password: values.password }, { onSuccess: ({ ticket }) => ticket && onNeedsCode(ticket) })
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
        value={values.email}
        onChange={handleChange}
      />
      <TextField
        type="password"
        name="password"
        label="Password"
        autoComplete="current-password"
        required
        fullWidth
        value={values.password}
        onChange={handleChange}
      />
      {login.isError && <Alert severity="error">{login.error.message}</Alert>}
      <Button type="submit" variant="contained" size="large" fullWidth loading={login.isPending}>
        Sign in
      </Button>
    </Box>
  )
}

export default LoginForm
