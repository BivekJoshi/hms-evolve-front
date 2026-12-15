import PaymentMethodFields from './PaymentMethodFields.jsx'
import FormFieldGrid from '../../form/FormFieldGrid.jsx'
import { DEPOSIT_FIELDS } from '../../constants/billing.js'
import { isPayingIn } from '../../helper/payment.js'

/** Money paid in advance: `value` is `{ treatment, medicine, method, reference }`. */
function DepositFields({ value, onChange }) {
  return (
    <>
      <FormFieldGrid fields={DEPOSIT_FIELDS} values={value} onChange={(name, next) => onChange({ ...value, [name]: next })} />
      {isPayingIn(value) && <PaymentMethodFields value={value} onChange={onChange} />}
    </>
  )
}

export default DepositFields
