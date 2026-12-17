import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import NewPasswordFields from './NewPasswordFields.jsx'
import { newPasswordErrors } from '../helper/password.js'
import { useSignup } from '../hooks/useAuth.js'
import { EMAIL_PATTERN } from '../utils/format.js'

const EMPTY = {
  hospitalName: '',
  hospitalPhone: '',
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
}

function validate(values) {
  const errors = newPasswordErrors(values)
  if (!values.hospitalName.trim()) errors.hospitalName = 'Enter the hospital name'
  if (!values.name.trim()) errors.name = 'Enter your full name'
  if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Enter a valid email address'
  return errors
}

function SectionLabel({ children }) {
  return (
    <Typography variant="h3" component="h2" sx={{ mt: 1 }}>
      {children}
    </Typography>
  )
}

/** Registers the hospital and its admin. GuestRoute then moves on to verification. */
function SignupForm() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const signup = useSignup()

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    signup.mutate({
      hospitalName: values.hospitalName.trim(),
      hospitalPhone: values.hospitalPhone.trim(),
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
    })
  }

  const field = (name, props) => (
    <TextField
      name={name}
      value={values[name]}
      onChange={handleChange}
      error={Boolean(errors[name])}
      helperText={errors[name]}
      fullWidth
      {...props}
    />
  )

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit}
      sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
    >
      <SectionLabel>Hospital</SectionLabel>
      {field('hospitalName', { label: 'Hospital name', required: true, autoComplete: 'organization' })}
      {field('hospitalPhone', { label: 'Hospital phone', type: 'tel', autoComplete: 'off', helperText: 'Patients see it on your papers and your web page' })}

      <SectionLabel>Your account</SectionLabel>
      {field('name', { label: 'Full name', required: true, autoComplete: 'name' })}
      {field('email', { label: 'Work email', type: 'email', required: true, autoComplete: 'email' })}
      <NewPasswordFields label="Password" values={values} errors={errors} onChange={handleChange} />

      {signup.isError && <Alert severity="error">{signup.error.message}</Alert>}
      <Button type="submit" variant="contained" size="large" fullWidth loading={signup.isPending}>
        Register hospital
      </Button>
    </Box>
  )
}

export default SignupForm
