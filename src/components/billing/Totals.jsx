import { SlipRows } from '../common/PrintSlip.jsx'
import { formatMoney } from '../../utils/format.js'

/** What calculateBill() worked out, ending in the total to pay. */
function Totals({ sums }) {
  return (
    <SlipRows
      rows={[
        (sums.taxes.length > 0 || sums.discount > 0) && ['Subtotal', formatMoney(sums.subtotal)],
        sums.discount > 0 && ['Discount', `− ${formatMoney(sums.discount)}`],
        ...sums.taxes.map((tax) => [`${tax.name} ${tax.ratePercent}%`, formatMoney(tax.amount)]),
        ['Total to pay', formatMoney(sums.total), true],
      ]}
    />
  )
}

export default Totals
