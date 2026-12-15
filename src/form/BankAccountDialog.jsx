import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormFieldGrid from './FormFieldGrid.jsx'
import { BANK_ACCOUNT_FIELDS } from '../constants/kyb.js'
import { useAddBankAccount, useUpdateBankAccount } from '../hooks/useKyb.js'

const toValues = (account) =>
  Object.fromEntries(BANK_ACCOUNT_FIELDS.map((field) => [field.name, account?.[field.name] ?? '']))

function validate(values) {
  const errors = {}
  for (const field of BANK_ACCOUNT_FIELDS) {
    if (field.required && !values[field.name].trim()) errors[field.name] = `${field.label} is required`
  }
  return errors
}

/**
 * Add a bank account (`account` null) or edit one. Render it only while open,
 * so each opening starts from fresh values.
 */
function BankAccountDialog({ account, hasOtherAccounts, onClose }) {
  const [values, setValues] = useState(() => toValues(account))
  const [errors, setErrors] = useState({})
  const [makePrimary, setMakePrimary] = useState(false)
  const add = useAddBankAccount()
  const update = useUpdateBankAccount()
  const mutation = account ? update : add

  // The first account is primary automatically, and the primary stays primary
  // until another is chosen, so the choice only appears when it means something.
  const canChoosePrimary = hasOtherAccounts && !account?.isPrimary

  const handleChange = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const payload = Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value.trim()]))
    if (canChoosePrimary) payload.isPrimary = makePrimary
    mutation.mutate(account ? { id: account.id, ...payload } : payload, { onSuccess: onClose })
  }

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <Box component="form" noValidate onSubmit={handleSubmit}>
        <DialogTitle>{account ? 'Edit bank account' : 'Add bank account'}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <FormFieldGrid fields={BANK_ACCOUNT_FIELDS} values={values} errors={errors} onChange={handleChange} />
          </Box>
          {canChoosePrimary && (
            <FormControlLabel
              sx={{ mt: 1.5 }}
              control={<Checkbox checked={makePrimary} onChange={(event) => setMakePrimary(event.target.checked)} />}
              label="Use as the primary account for settlements"
            />
          )}
          {mutation.isError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {mutation.error.message}
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button color="inherit" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" loading={mutation.isPending}>
            {account ? 'Save changes' : 'Add account'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}

export default BankAccountDialog
