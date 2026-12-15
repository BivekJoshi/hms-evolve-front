import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import NewPasswordFields from './NewPasswordFields.jsx'
import { newPasswordErrors } from '../helper/password.js'
import { useResetPassword } from '../hooks/useAuth.js'

/** `token` comes from the emailed link. */
function ResetPasswordForm({ token }) {
  const [values, setValues] = useState({ password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const reset = useResetPassword()

  if (reset.isSuccess) return <Alert severity="success">{reset.data.message}</Alert>

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = newPasswordErrors(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) reset.mutate({ token, password: values.password })
  }

  return (
    <Box component="form" noValidate onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <NewPasswordFields values={values} errors={errors} onChange={handleChange} />
      {reset.isError && <Alert severity="error">{reset.error.message}</Alert>}
      <Button type="submit" variant="contained" size="large" fullWidth loading={reset.isPending}>
        Set new password
      </Button>
    </Box>
  )
}

export default ResetPasswordForm
