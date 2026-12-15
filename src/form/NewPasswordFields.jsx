import TextField from '@mui/material/TextField'
import { PASSWORD_HINT } from '../helper/password.js'

/** A new password and its confirmation (`password`, `confirmPassword`). Check them with newPasswordErrors(). */
function NewPasswordFields({ label = 'New password', values, errors, onChange }) {
  return (
    <>
      <TextField
        type="password"
        name="password"
        label={label}
        autoComplete="new-password"
        required
        fullWidth
        value={values.password}
        onChange={onChange}
        error={Boolean(errors.password)}
        helperText={errors.password || PASSWORD_HINT}
      />
      <TextField
        type="password"
        name="confirmPassword"
        label={`Confirm ${label.toLowerCase()}`}
        autoComplete="new-password"
        required
        fullWidth
        value={values.confirmPassword}
        onChange={onChange}
        error={Boolean(errors.confirmPassword)}
        helperText={errors.confirmPassword}
      />
    </>
  )
}

export default NewPasswordFields
