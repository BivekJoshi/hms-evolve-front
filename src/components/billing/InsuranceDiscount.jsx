import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'

/**
 * The discounts the admin set for this patient's insurance. The desk looks at the
 * card, then ticks one; only one counts. `value` is the payment form's.
 */
function InsuranceDiscount({ insurances = [], value, onChange }) {
  return insurances.map(({ id, insurer, memberNo, discountPercent }) => (
    <FormControlLabel
      key={id}
      control={<Checkbox checked={value.insuranceId === id} onChange={(event) => onChange({ ...value, insuranceId: event.target.checked ? id : null })} />}
      label={`${insurer}, member ${memberNo}: ${discountPercent}% off`}
    />
  ))
}

export default InsuranceDiscount
