import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { USES_ADDRESSES } from '../../config/env.js'
import { BILLING_CYCLES } from '../../constants/plans.js'
import { useApproveKyb, useRejectKyb } from '../../hooks/usePlatformKyb.js'
import { tokens } from '../../theme/tokens.js'
import { formatDateTime } from '../../utils/format.js'

/** Approve, or send back with a reason. Shows the outcome once decided. */
function KybDecision({ kyb }) {
  const approve = useApproveKyb()
  const reject = useRejectKyb()
  const [dialog, setDialog] = useState(null) // 'approve' | 'reject' | null
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [notice, setNotice] = useState('')

  const hospitalName = kyb.hospital.name

  const closeDialog = () => {
    setDialog(null)
    setReasonError('')
    approve.reset()
    reject.reset()
  }

  const handleApprove = () => {
    approve.mutate(kyb.hospitalId, {
      onSuccess: (data) => {
        setNotice(data.message)
        setDialog(null)
      },
    })
  }

  const handleReject = (event) => {
    event.preventDefault()
    if (!reason.trim()) {
      setReasonError('Say what needs to change, so the hospital knows what to fix')
      return
    }
    reject.mutate(
      { hospitalId: kyb.hospitalId, reason: reason.trim() },
      {
        onSuccess: (data) => {
          setNotice(data.message)
          setDialog(null)
          setReason('')
        },
      },
    )
  }

  return (
    <Paper variant="outlined" sx={{ p: 3, borderColor: tokens.line, borderRadius: 3, position: { md: 'sticky' }, top: { md: 132 } }}>
      <Typography variant="h3" sx={{ mb: 1 }}>
        Decision
      </Typography>

      {notice && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {notice}
        </Alert>
      )}

      {kyb.status === 'SUBMITTED' && (
        <>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 2.5 }}>
            Compare the details with the uploaded documents before deciding.
          </Typography>
          {!kyb.plan && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              No subscription plan chosen. Send it back so the hospital can choose one.
            </Alert>
          )}
          <Box sx={{ display: 'grid', gap: 1.25 }}>
            <Button variant="contained" size="large" onClick={() => setDialog('approve')} disabled={!kyb.plan}>
              Approve hospital
            </Button>
            <Button variant="outlined" color="inherit" size="large" onClick={() => setDialog('reject')}>
              Send back for changes
            </Button>
          </Box>
        </>
      )}

      {kyb.status === 'APPROVED' && (
        <Typography variant="body2" color="textSecondary">
          Approved {formatDateTime(kyb.reviewedAt)} by {kyb.reviewedBy?.name ?? 'an admin'}. The hospital is active.
        </Typography>
      )}

      {kyb.status === 'REJECTED' && (
        <>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 1.5 }}>
            Sent back {formatDateTime(kyb.reviewedAt)} by {kyb.reviewedBy?.name ?? 'an admin'}. The hospital can
            update it and submit again.
          </Typography>
          <Box sx={{ p: 1.5, bgcolor: tokens.amberTint, borderRadius: 1.5, fontSize: '0.9rem' }}>{kyb.rejectionReason}</Box>
        </>
      )}

      {(kyb.status === 'NOT_STARTED' || kyb.status === 'IN_PROGRESS') && (
        <Typography variant="body2" color="textSecondary">
          The hospital hasn't submitted yet. You can decide once they do.
        </Typography>
      )}

      <Dialog open={dialog === 'approve'} onClose={closeDialog} maxWidth="xs" fullWidth>
        <DialogTitle>Approve {hospitalName}?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            The hospital becomes active and its team can start using HMS Evolve
            {kyb.plan && `, on the ${kyb.plan.name} plan billed ${BILLING_CYCLES[kyb.billingCycle].label.toLowerCase()}`}.
            {USES_ADDRESSES && ` Its web page opens, with its address${kyb.hospital.phone ? ` and the phone number ${kyb.hospital.phone}` : ''}.`}
          </DialogContentText>
          {approve.isError && <Alert severity="error" sx={{ mt: 2 }}>{approve.error.message}</Alert>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button color="inherit" onClick={closeDialog}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleApprove} loading={approve.isPending}>
            Approve
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={dialog === 'reject'} onClose={closeDialog} maxWidth="sm" fullWidth>
        <Box component="form" noValidate onSubmit={handleReject}>
          <DialogTitle>Send {hospitalName} back for changes</DialogTitle>
          <DialogContent>
            <DialogContentText sx={{ mb: 2 }}>
              The hospital sees this message and can update its details before submitting again.
            </DialogContentText>
            <TextField
              label="What needs to change"
              required
              multiline
              minRows={4}
              fullWidth
              autoFocus
              value={reason}
              onChange={(event) => {
                setReason(event.target.value)
                setReasonError('')
              }}
              error={Boolean(reasonError)}
              helperText={reasonError || 'For example: the licence scan is unreadable, upload a clearer copy.'}
            />
            {reject.isError && <Alert severity="error" sx={{ mt: 2 }}>{reject.error.message}</Alert>}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button color="inherit" onClick={closeDialog}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" loading={reject.isPending}>
              Send back
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Paper>
  )
}

export default KybDecision
