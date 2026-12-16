import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import FormFieldGrid from './FormFieldGrid.jsx'
import { EMAIL_PATTERN } from '../utils/format.js'

/** Text for every field, except a tick (true or false) and a file. */
function startValue({ name, type }, initialValues) {
  if (type === 'checkbox') return Boolean(initialValues?.[name])
  if (type === 'file') return null
  return String(initialValues?.[name] ?? '')
}

function validate(fields, values) {
  const errors = {}
  for (const { name, label, type, required, minLength } of fields) {
    const value = typeof values[name] === 'string' ? values[name].trim() : values[name]
    if (required && !value) errors[name] = type === 'file' ? 'Choose a file first' : `${label} is required`
    else if (value && type === 'email' && !EMAIL_PATTERN.test(value)) errors[name] = 'Enter a valid email address'
    else if (value && minLength && value.length < minLength) errors[name] = `Use at least ${minLength} characters`
  }
  return errors
}

/**
 * A short form in a dialog, described by `fields` (FormFieldGrid); one with
 * `when(values)` shows only while that is true. Render it only while open, so it
 * starts fresh. `mutation` saves it; `toPayload(values)` shapes
 * the request; `onSaved(response)` runs once the server has accepted it.
 * `errorAction(error, sendAgain)` may offer a way on from a refusal;
 * `sendAgain(extra)` sends the form as it now is, with `extra` added.
 * `extraAction` is a further button beside Cancel, and `top` stands above the text. `moreFields(error)` may answer a
 * refusal with fields to fill in as well, such as a witness.
 */
function FormDialog({ title, text, fields, initialValues, mutation, toPayload, submitLabel, onClose, onSaved, errorAction, extraAction, moreFields, top }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((field) => [field.name, startValue(field, initialValues)])))
  const [errors, setErrors] = useState({})
  const [asked, setAsked] = useState([]) // by a refusal; from then on part of the form
  const shown = [...fields, ...asked].filter((field) => !field.when || field.when(values))

  const handleChange = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const send = (extra) => {
    const nextErrors = validate(shown, values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return
    mutation.mutate({ ...(toPayload ? toPayload(values) : values), ...extra }, { onSuccess: onSaved, onError: (error) => setAsked(moreFields?.(error) ?? asked) })
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    // React passes events up to the component that opened the dialog: without this,
    // saving here would also submit a form the dialog was opened from.
    event.stopPropagation()
    send()
  }

  return (
    <Dialog open onClose={mutation.isPending ? undefined : onClose} maxWidth="sm" fullWidth>
      <Box component="form" noValidate onSubmit={handleSubmit}>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          {top}
          {text && <DialogContentText sx={{ mb: 2 }}>{text}</DialogContentText>}
          <Box sx={{ pt: 1 }}>
            <FormFieldGrid fields={shown} values={values} errors={errors} onChange={handleChange} disabled={mutation.isPending} />
          </Box>
          {mutation.isError && (
            <Alert severity="error" sx={{ mt: 2 }} action={errorAction?.(mutation.error, send)}>
              {mutation.error.message}
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          {extraAction && <Box sx={{ mr: 'auto' }}>{extraAction}</Box>}
          <Button color="inherit" onClick={onClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" loading={mutation.isPending}>
            {submitLabel}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}

export default FormDialog
