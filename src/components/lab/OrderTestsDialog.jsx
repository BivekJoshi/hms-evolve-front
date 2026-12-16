import ItemPicker from '../order/ItemPicker.jsx'
import OrderDialog from '../order/OrderDialog.jsx'
import { SAMPLE_TYPES } from '../../constants/lab.js'
import { useLabTests } from '../../hooks/useLab.js'
import { formatMoney } from '../../utils/format.js'

const TestPicker = (props) => (
  <ItemPicker
    label="Add a test"
    useItems={useLabTests}
    describe={(test) => `${test.name} · ${SAMPLE_TYPES[test.sample]} · ${formatMoney(test.price)}`}
    emptyText="No tests on the list yet. The lab or an admin adds them."
    {...props}
  />
)

/** Choose lab tests to order; see OrderDialog. */
function OrderTestsDialog({ noteLabel = 'Note for the lab', ...props }) {
  return <OrderDialog Picker={TestPicker} idsField="testIds" noun={['test', 'tests']} noteLabel={noteLabel} {...props} />
}

export default OrderTestsDialog
