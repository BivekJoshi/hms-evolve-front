import { SlipRows } from '../common/PrintSlip.jsx'
import { subtractMoney } from '../../helper/billMath.js'
import { formatMoney } from '../../utils/format.js'

/** What calculateBill() worked out, less what the deposit pays, ending in the total to pay now. */
function Totals({ sums, fromDeposit = 0 }) {
  return (
    <SlipRows
      rows={[
        (sums.taxes.length > 0 || sums.discount > 0) && ['Subtotal', formatMoney(sums.subtotal)],
        sums.discount > 0 && ['Discount', `− ${formatMoney(sums.discount)}`],
        ...sums.taxes.map((tax) => [`${tax.name} ${tax.ratePercent}%`, formatMoney(tax.amount)]),
        fromDeposit > 0 && ['Total', formatMoney(sums.total)],
        fromDeposit > 0 && ['From the deposit', `− ${formatMoney(fromDeposit)}`],
        ['Total to pay', formatMoney(subtractMoney(sums.total, fromDeposit)), true],
      ]}
    />
  )
}

export default Totals
