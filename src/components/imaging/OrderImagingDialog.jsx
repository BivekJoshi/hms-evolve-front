import ItemPicker from '../order/ItemPicker.jsx'
import OrderDialog from '../order/OrderDialog.jsx'
import { useStudies } from '../../hooks/useImaging.js'
import { formatMoney } from '../../utils/format.js'

const StudyPicker = (props) => (
  <ItemPicker
    label="Add an X-ray or scan"
    useItems={useStudies}
    describe={(study) => `${study.name} · ${formatMoney(study.price)}`}
    emptyText="No examinations on the list yet. Radiology or an admin adds them."
    {...props}
  />
)

/** Choose X-rays and scans to order; see OrderDialog. */
function OrderImagingDialog({ noteLabel = 'What you want to know', ...props }) {
  return <OrderDialog Picker={StudyPicker} idsField="studyIds" noun={['examination', 'examinations']} noteLabel={noteLabel} noteLength={500} {...props} />
}

export default OrderImagingDialog
