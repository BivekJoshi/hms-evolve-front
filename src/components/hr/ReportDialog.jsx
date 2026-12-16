import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import ReportFields from './ReportFields.jsx'
import { toReportValues } from '../../constants/hr.js'
import { useSaveReport } from '../../hooks/useHr.js'
import { formatLongDay } from '../../utils/hospitalTime.js'

/** One's own report on `day`, written or changed without leaving. Emptied, it is gone. */
function ReportDialog({ day, report, onClose, onSaved }) {
  const save = useSaveReport()
  const [values, setValues] = useState(() => toReportValues(report))

  return (
    <Dialog open onClose={save.isPending ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{formatLongDay(day)}</DialogTitle>
      <DialogContent>
        <ReportFields values={values} onChange={setValues} disabled={save.isPending} />
        {save.isError && <Alert severity="error" sx={{ mt: 2 }}>{save.error.message}</Alert>}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose} disabled={save.isPending}>Cancel</Button>
        <Button variant="contained" loading={save.isPending} onClick={() => save.mutate({ day, ...values }, { onSuccess: onSaved })}>Save report</Button>
      </DialogActions>
    </Dialog>
  )
}

export default ReportDialog
