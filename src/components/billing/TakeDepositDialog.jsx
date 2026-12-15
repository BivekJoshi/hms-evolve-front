import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import DepositFields from './DepositFields.jsx'
import { newRequestKey } from '../../helper/billMath.js'
import { isPayingIn, NEW_DEPOSIT, toDepositPayment } from '../../helper/payment.js'
import { useTakeDeposit } from '../../hooks/useDeposits.js'

/** A patient pays in advance. Render it only while open. */
function TakeDepositDialog({ patient, onClose, onSaved }) {
  const take = useTakeDeposit()
  const [requestKey] = useState(newRequestKey) // the same payment, however often it is sent
  const [value, setValue] = useState(NEW_DEPOSIT)

  return (
    <Dialog open onClose={take.isPending ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Deposit from {patient.name}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1, display: 'grid', gap: 2.5 }}>
          <DepositFields value={value} onChange={setValue} />
          {take.isError && <Alert severity="error">{take.error.message}</Alert>}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose} disabled={take.isPending}>
          Not now
        </Button>
        <Button
          variant="contained"
          onClick={() => take.mutate({ patientId: patient.id, ...toDepositPayment(value, requestKey) }, { onSuccess: onSaved })}
          disabled={!isPayingIn(value)}
          loading={take.isPending}
        >
          Take deposit
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default TakeDepositDialog
