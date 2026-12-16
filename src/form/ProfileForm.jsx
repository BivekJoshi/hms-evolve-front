import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { useAuth, useUpdateProfile } from '../hooks/useAuth.js'

/** Your own name and phone. The email is how you sign in; only an admin can change it. */
function ProfileForm() {
  const { user } = useAuth()
  const [values, setValues] = useState({ name: user.name, phone: user.phone ?? '' })
  const update = useUpdateProfile()

  const unchanged = values.name.trim() === user.name && values.phone.trim() === (user.phone ?? '')

  const handleChange = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
    update.reset()
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    update.mutate({ name: values.name.trim(), phone: values.phone.trim() })
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
      <TextField name="name" label="Full name" autoComplete="name" required fullWidth value={values.name} onChange={handleChange} />
      <TextField name="phone" label="Phone" type="tel" autoComplete="tel" fullWidth value={values.phone} onChange={handleChange} />
      <TextField label="Email" value={user.email} disabled fullWidth helperText="You sign in with this address." />
      {update.isError && <Alert severity="error">{update.error.message}</Alert>}
      {update.isSuccess && <Alert severity="success">{update.data.message}</Alert>}
      <Button type="submit" variant="contained" disabled={unchanged} loading={update.isPending} sx={{ alignSelf: 'flex-start' }}>
        Save changes
      </Button>
    </Box>
  )
}

export default ProfileForm
