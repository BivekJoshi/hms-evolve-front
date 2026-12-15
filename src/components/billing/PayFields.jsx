import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import PaymentMethodFields from './PaymentMethodFields.jsx'
import Totals from './Totals.jsx'
import { coveredBy } from '../../helper/billMath.js'
import { depositUsed } from '../../helper/payment.js'
import { formatMoney } from '../../utils/format.js'

/** The end of every payment form: the total, the deposit, and how the rest is paid. */
function PayFields({ sums, deposit, value, onChange }) {
  const covered = coveredBy(deposit, sums)
  const fromDeposit = depositUsed(value, deposit, sums)
  return (
    <>
      {covered > 0 && (
        <FormControlLabel
          control={<Checkbox checked={value.useDeposit} onChange={(event) => onChange({ ...value, useDeposit: event.target.checked })} />}
          label={`Use the deposit: it can pay ${formatMoney(covered)} of this`}
        />
      )}
      <Totals sums={sums} fromDeposit={fromDeposit} />
      {(fromDeposit === 0 || fromDeposit < sums.total) && <PaymentMethodFields value={value} onChange={onChange} />}
    </>
  )
}

export default PayFields
