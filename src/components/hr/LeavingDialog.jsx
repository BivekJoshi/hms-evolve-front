import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import ReportFields from './ReportFields.jsx'
import { toReportValues } from '../../constants/hr.js'
import { formatMinutes } from '../../utils/format.js'

/** "I'm leaving": the time worked, and a report on the day, filled in with what was written earlier. `mutation` is usePressClock(). */
function LeavingDialog({ clock, mutation, onClose, onLeft }) {
  const [values, setValues] = useState(() => toReportValues(clock.report))
  const { day, workedMinutes, breakSince } = clock

  return (
    <Dialog open onClose={mutation.isPending ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Are you leaving?</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2.5 }}>
          You have worked {formatMinutes(workedMinutes)}.{breakSince && ' Your break ends as well.'} Write about your day if you like, or just leave.
        </DialogContentText>
        <ReportFields values={values} onChange={setValues} disabled={mutation.isPending} />
        {mutation.isError && <Alert severity="error" sx={{ mt: 2 }}>{mutation.error.message}</Alert>}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose} disabled={mutation.isPending}>Stay</Button>
        <Button variant="contained" loading={mutation.isPending} onClick={() => mutation.mutate({ isHere: false, report: { day, ...values } }, { onSuccess: onLeft })}>I’m leaving</Button>
      </DialogActions>
    </Dialog>
  )
}

export default LeavingDialog
