import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import NewPasswordFields from './NewPasswordFields.jsx'
import { newPasswordErrors } from '../helper/password.js'
import { useChangePassword } from '../hooks/useAuth.js'

const EMPTY = { currentPassword: '', password: '', confirmPassword: '' }

function ChangePasswordForm() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const change = useChangePassword()

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    change.reset()
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = newPasswordErrors(values)
    if (!values.currentPassword) nextErrors.currentPassword = 'Enter your current password'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    change.mutate(
      { currentPassword: values.currentPassword, newPassword: values.password },
      { onSuccess: () => setValues(EMPTY) },
    )
  }

  return (
    <Box component="form" noValidate onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
      <TextField
        type="password"
        name="currentPassword"
        label="Current password"
        autoComplete="current-password"
        required
        fullWidth
        value={values.currentPassword}
        onChange={handleChange}
        error={Boolean(errors.currentPassword)}
        helperText={errors.currentPassword}
      />
      <NewPasswordFields values={values} errors={errors} onChange={handleChange} />
      {change.isError && <Alert severity="error">{change.error.message}</Alert>}
      {change.isSuccess && <Alert severity="success">{change.data.message}</Alert>}
      <Button type="submit" variant="contained" loading={change.isPending} sx={{ alignSelf: 'flex-start' }}>
        Change password
      </Button>
    </Box>
  )
}

export default ChangePasswordForm
