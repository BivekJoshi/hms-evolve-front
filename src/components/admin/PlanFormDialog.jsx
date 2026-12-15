import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import Switch from '@mui/material/Switch'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { MAX_PLAN_FEATURES, PLAN_FIELDS } from '../../constants/plans.js'
import { useCreatePlan, useUpdatePlan } from '../../hooks/usePlans.js'

const asText = (value) => (value === null || value === undefined ? '' : String(value))

function initialValues(plan) {
  if (!plan) {
    return { name: '', code: '', priceMonthly: '', priceYearly: '', currency: 'NPR', maxUsers: '', description: '', features: '', sortOrder: '0' }
  }
  return {
    ...Object.fromEntries(PLAN_FIELDS.map((field) => [field.name, asText(plan[field.name])])),
    features: (plan.features ?? []).join('\n'),
  }
}

const featureLines = (text) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

function validate(values, { editing }) {
  const errors = {}
  const number = (name) => Number(values[name])
  const filled = (name) => values[name].trim() !== ''

  if (!values.name.trim()) errors.name = 'Plan name is required'
  if (editing && !values.code.trim()) errors.code = 'Code is required'
  if (!filled('priceMonthly')) errors.priceMonthly = 'Monthly price is required'
  else if (!(number('priceMonthly') >= 0)) errors.priceMonthly = 'Enter 0 or more'
  if (filled('priceYearly') && !(number('priceYearly') >= 0)) errors.priceYearly = 'Enter 0 or more, or leave it blank'
  if (!/^[A-Za-z]{3}$/.test(values.currency.trim())) errors.currency = 'Use a 3-letter code, such as NPR'
  if (filled('maxUsers') && !(Number.isInteger(number('maxUsers')) && number('maxUsers') >= 1)) {
    errors.maxUsers = 'Enter a whole number, 1 or more, or leave it blank'
  }
  if (filled('sortOrder') && !(Number.isInteger(number('sortOrder')) && number('sortOrder') >= 0)) {
    errors.sortOrder = 'Enter a whole number, 0 or more'
  }
  if (featureLines(values.features).length > MAX_PLAN_FEATURES) {
    errors.features = `List at most ${MAX_PLAN_FEATURES} items`
  }
  return errors
}

/** The request body. Blank optional fields clear them: no yearly price, no staff limit. */
function toPayload(values, { editing }) {
  const payload = {
    name: values.name.trim(),
    priceMonthly: values.priceMonthly.trim(),
    priceYearly: values.priceYearly.trim() || null,
    currency: values.currency.trim().toUpperCase(),
    maxUsers: values.maxUsers.trim() || null,
    description: values.description.trim() || null,
    features: featureLines(values.features),
    sortOrder: values.sortOrder.trim() || '0',
    isActive: values.isActive,
  }
  if (editing || values.code.trim()) payload.code = values.code.trim()
  return payload
}

/**
 * Create or edit a plan. Mount it with a `key` per plan so it opens fresh.
 * `onSaved(message)` runs after the server accepts it.
 */
function PlanFormDialog({ open, plan, onClose, onSaved }) {
  const editing = Boolean(plan)
  const [values, setValues] = useState(() => ({ ...initialValues(plan), isActive: plan?.isActive ?? true }))
  const [errors, setErrors] = useState({})
  const create = useCreatePlan()
  const update = useUpdatePlan()
  const save = editing ? update : create

  const handleChange = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate(values, { editing })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const payload = toPayload(values, { editing })
    save.mutate(editing ? { id: plan.id, ...payload } : payload, {
      onSuccess: (data) => onSaved(data.message),
    })
  }

  return (
    <Dialog open={open} onClose={save.isPending ? undefined : onClose} maxWidth="md" fullWidth>
      <Box component="form" noValidate onSubmit={handleSubmit}>
        <DialogTitle>{editing ? `Edit ${plan.name}` : 'New plan'}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <FormFieldGrid fields={PLAN_FIELDS} values={values} errors={errors} onChange={handleChange} disabled={save.isPending} />
          </Box>
          <FormControlLabel
            sx={{ mt: 2 }}
            control={
              <Switch
                checked={values.isActive}
                onChange={(event) => handleChange('isActive', event.target.checked)}
                disabled={save.isPending}
              />
            }
            label="Offer this plan to hospitals"
          />
          {save.isError && <Alert severity="error" sx={{ mt: 2 }}>{save.error.message}</Alert>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button color="inherit" onClick={onClose} disabled={save.isPending}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" loading={save.isPending}>
            {editing ? 'Save changes' : 'Create plan'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}

export default PlanFormDialog
