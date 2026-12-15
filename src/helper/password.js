const MIN_LENGTH = 8

export const PASSWORD_HINT = `At least ${MIN_LENGTH} characters`

/** Errors for a new password typed twice. The backend checks the rest (utils/passwordRules.js there). */
export function newPasswordErrors({ password, confirmPassword }) {
  const errors = {}
  if (password.length < MIN_LENGTH) errors.password = `Use at least ${MIN_LENGTH} characters`
  if (confirmPassword !== password) errors.confirmPassword = 'The passwords do not match'
  return errors
}
