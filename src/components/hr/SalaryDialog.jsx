import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'
import PayLines from './PayLines.jsx'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { PAY_BASIS } from '../../constants/hr.js'
import { fromPayLines, toPayLines } from '../../helper/payLines.js'

const FIELDS = [
  { name: 'amount', label: 'Basic pay (NPR)', type: 'number', min: 0, step: 0.01, required: true },
  { name: 'basis', label: 'For', type: 'select', required: true, options: Object.entries(PAY_BASIS).map(([value, label]) => ({ value, label })), hint: 'By the day or hour, attendance decides' },
  { name: 'effectiveFrom', label: 'From', type: 'date', required: true, full: true, hint: 'A month is paid with the salary in force on its last day' },
]

/** Set a salary: the basic pay, allowances and deductions. `latest` fills it in, to change what is different. */
function SalaryDialog({ person, latest, mutation, onClose, onSaved }) {
  const [values, setValues] = useState({ amount: String(latest?.amount ?? ''), basis: latest?.basis ?? 'MONTHLY', effectiveFrom: latest ? '' : person.employment.joinedOn })
  const [lines, setLines] = useState(() => toPayLines(latest?.lines ?? []))
  const personId = person.id

  const handleSubmit = (event) => {
    event.preventDefault()
    mutation.mutate({ id: personId, ...values, amount: Number(values.amount), lines: fromPayLines(lines, true) }, { onSuccess: onSaved })
  }

  return (
    <Dialog open onClose={mutation.isPending ? undefined : onClose} maxWidth="md" fullWidth>
      <Box component="form" noValidate onSubmit={handleSubmit}>
        <DialogTitle>{latest ? 'Change the salary' : 'Set the salary'}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1, mb: 3 }}>
            <FormFieldGrid fields={FIELDS} values={values} onChange={(name, value) => setValues((current) => ({ ...current, [name]: value }))} disabled={mutation.isPending} />
          </Box>
          <Typography variant="h3" component="h3" sx={{ mb: 0.5 }}>Allowances and deductions</Typography>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>Tax is not worked out for you. Add it here if it is the same each month, or on the payslip if it changes.</Typography>
          <PayLines lines={lines} onChange={setLines} withPercent disabled={mutation.isPending} />
          {mutation.isError && <Alert severity="error" sx={{ mt: 2 }}>{mutation.error.message}</Alert>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button color="inherit" onClick={onClose} disabled={mutation.isPending}>Cancel</Button>
          <Button type="submit" variant="contained" loading={mutation.isPending}>Save salary</Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}

export default SalaryDialog
