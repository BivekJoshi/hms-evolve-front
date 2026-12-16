import TextField from '@mui/material/TextField'
import { fonts } from '../theme/tokens.js'

const FORMS = {
  app: { label: 'Code from the app', inputMode: 'numeric', autoComplete: 'one-time-code', maxLength: 7 },
  recovery: { label: 'Recovery code', inputMode: 'text', autoComplete: 'off', maxLength: 14 },
}

/** The code of a second step: six digits from the app, or a longer recovery code. */
function CodeField({ kind = 'app', value, onChange, ...field }) {
  const { label, ...input } = FORMS[kind]
  return (
    <TextField
      name="code"
      label={label}
      required
      fullWidth
      value={value}
      onChange={(event) => onChange(event.target.value)}
      slotProps={{ htmlInput: { ...input, autoCapitalize: 'characters', spellCheck: false, style: { fontFamily: fonts.mono, letterSpacing: '0.12em' } } }}
      {...field}
    />
  )
}

export default CodeField
