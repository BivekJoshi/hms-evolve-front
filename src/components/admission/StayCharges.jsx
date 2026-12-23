import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import DeleteOutlined from '@mui/icons-material/DeleteOutlined'
import WorkDoctor from '../billing/WorkDoctor.jsx'
import WorkDoctorDialog from '../billing/WorkDoctorDialog.jsx'
import WorkDoctorField from '../billing/WorkDoctorField.jsx'
import Panel from '../common/Panel.jsx'
import FormDialog from '../../form/FormDialog.jsx'
import { REASON_FIELD } from '../../constants/billing.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAddCharge, useCancelCharge, useNameChargeDoctor } from '../../hooks/useAdmissions.js'
import { useBillingOptions } from '../../hooks/useBilling.js'
import { tokens } from '../../theme/tokens.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

function AddServiceDialog({ id, onClose }) {
  const options = useBillingOptions()
  const add = useAddCharge()
  const [requestKey] = useState(newRequestKey)
  const [service, setService] = useState(null)
  const [quantity, setQuantity] = useState('1')
  const [doctorId, setDoctorId] = useState(null)
  const doctors = options.data?.doctors ?? []
  const isCount = Number.isInteger(Number(quantity)) && Number(quantity) >= 1

  return (
    <Dialog open onClose={add.isPending ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Add a service</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1, display: 'grid', gap: 2 }}>
          <Autocomplete
            value={service}
            onChange={(event, next) => setService(next)}
            options={options.data?.services ?? []}
            getOptionLabel={(item) => item.name}
            getOptionKey={(item) => item.id}
            isOptionEqualToValue={(a, b) => a.id === b.id}
            loading={options.isPending}
            noOptionsText={options.error?.message ?? 'Not on the price list. An admin adds services under Prices and tax.'}
            renderInput={(params) => <TextField {...params} label="Service" />}
          />
          <TextField type="number" label="How many" value={quantity} onChange={(event) => setQuantity(event.target.value)} slotProps={{ htmlInput: { min: 1 } }} />
          {doctors.length > 0 && <WorkDoctorField doctors={doctors} value={doctorId} onChange={setDoctorId} hint="If a doctor did it. Leave empty otherwise" />}
          {add.isError && <Alert severity="error">{add.error.message}</Alert>}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button color="inherit" onClick={onClose} disabled={add.isPending}>
          Not now
        </Button>
        <Button
          variant="contained"
          onClick={() => add.mutate({ id, serviceId: service?.id, quantity: Number(quantity), carriedOutById: doctorId, requestKey }, { onSuccess: onClose })}
          disabled={!service || !isCount}
          loading={add.isPending}
        >
          Add
        </Button>
      </DialogActions>
    </Dialog>
  )
}

/** What was put on the account, one by one and by whom. Nurses see and add only services. */
function StayCharges({ admission, canChange }) {
  const { id, charges } = admission
  const cancel = useCancelCharge()
  const name = useNameChargeDoctor()
  const [adding, setAdding] = useState(false)
  const [cancelling, setCancelling] = useState(null) // the charge
  const [naming, setNaming] = useState(null) // the charge whose doctor is being named
  const chargeId = cancelling?.id

  return (
    <Panel
      title="Services and other charges"
      action={
        canChange && (
          <Button size="small" variant="outlined" onClick={() => setAdding(true)}>
            Add service
          </Button>
        )
      }
    >
      {charges.length === 0 && <Typography color="textSecondary">None yet.</Typography>}
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {charges.map((charge) => (
          <Box component="li" key={charge.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1, borderTop: `1px solid ${tokens.line}` }}>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ textDecoration: charge.cancelledAt ? 'line-through' : 'none' }}>
                {charge.description}
                {charge.quantity > 1 && ` × ${charge.quantity}`}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                {charge.createdBy}, {formatDay(charge.createdAt)}, {formatTime(charge.createdAt)}
                {charge.cancelledAt && `. Taken off${charge.cancelReason ? `: ${charge.cancelReason}` : ''}`}
              </Typography>
              {charge.kind === 'SERVICE' && (
                <WorkDoctor
                  line={charge}
                  onChange={
                    canChange && !charge.cancelledAt
                      ? () => {
                          name.reset()
                          setNaming(charge)
                        }
                      : undefined
                  }
                />
              )}
            </Box>
            {canChange && charge.kind === 'SERVICE' && !charge.cancelledAt && (
              <IconButton
                size="small"
                aria-label={`Take off ${charge.description}`}
                onClick={() => {
                  cancel.reset()
                  setCancelling(charge)
                }}
              >
                <DeleteOutlined fontSize="small" />
              </IconButton>
            )}
          </Box>
        ))}
      </Box>
      {adding && <AddServiceDialog id={id} onClose={() => setAdding(false)} />}
      {naming && <WorkDoctorDialog line={naming} ids={{ id, chargeId: naming.id }} mutation={name} onClose={() => setNaming(null)} />}
      {cancelling && (
        <FormDialog
          title={`Take ${cancelling.description} off the account?`}
          fields={[REASON_FIELD]}
          mutation={cancel}
          toPayload={(values) => ({ id, chargeId, ...values })}
          submitLabel="Take off"
          onClose={() => setCancelling(null)}
          onSaved={() => setCancelling(null)}
        />
      )}
    </Panel>
  )
}

export default StayCharges
