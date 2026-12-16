import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import { PAYMENT_METHODS } from '../../constants/billing.js'

/** How the money is paid: `value` is `{ method, reference }`. */
function PaymentMethodFields({ value, onChange }) {
  return (
    <>
      <ToggleButtonGroup exclusive fullWidth value={value.method} onChange={(event, method) => method && onChange({ ...value, method })} aria-label="Paid by">
        {Object.entries(PAYMENT_METHODS).map(([method, label]) => (
          <ToggleButton key={method} value={method} sx={{ textTransform: 'none', px: 0.75, lineHeight: 1.4 }}>
            {label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {value.method !== 'CASH' && (
        <TextField
          label="Slip or transaction number"
          value={value.reference}
          onChange={(event) => onChange({ ...value, reference: event.target.value })}
          slotProps={{ htmlInput: { maxLength: 100 } }}
        />
      )}
    </>
  )
}

export default PaymentMethodFields
