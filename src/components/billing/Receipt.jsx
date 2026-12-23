import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { PrintSlip, SlipRows, SlipSection } from '../common/PrintSlip.jsx'
import { PAID_BY } from '../../constants/billing.js'
import { subtractMoney } from '../../helper/billMath.js'
import { formatMoney } from '../../utils/format.js'
import { formatPaperMoment } from '../../utils/hospitalTime.js'

/** A paid bill, for the patient. */
function Receipt({ bill }) {
  const { seller, patient, refund, fromDeposit } = bill
  const paidNow = subtractMoney(bill.total, fromDeposit)

  return (
    <PrintSlip label="Receipt" hospital={seller}>
      <SlipSection>
        <SlipRows
          rows={[
            ['Bill no.', bill.billNo],
            ['Date', formatPaperMoment(bill.createdAt)],
            patient && ['Patient', `${patient.name} (no. ${patient.patientNo})`],
            bill.customerName && ['Customer', bill.customerName],
          ]}
        />
      </SlipSection>

      <SlipSection>
        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 0.75 }}>
          {bill.lines.map((line) => (
            <Box component="li" key={line.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, fontSize: '0.9rem' }}>
              <Box>
                {line.description}
                {line.quantity > 1 && (
                  <Typography component="span" sx={{ display: 'block', fontSize: '0.8rem', color: 'text.secondary' }}>
                    {line.quantity} × {formatMoney(line.unitPrice)}
                  </Typography>
                )}
              </Box>
              <Box sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{formatMoney(line.amount)}</Box>
            </Box>
          ))}
        </Box>
      </SlipSection>

      <SlipSection>
        <SlipRows
          rows={[
            ['Subtotal', formatMoney(bill.subtotal)],
            bill.discount > 0 && [`Discount (${bill.discountReason})`, `− ${formatMoney(bill.discount)}`],
            ...bill.taxes.map((tax) => [`${tax.name} ${tax.ratePercent}%`, formatMoney(tax.amount)]),
            ['Total paid', formatMoney(bill.total), true],
            fromDeposit > 0 && ['From the deposit', formatMoney(fromDeposit)],
            fromDeposit > 0 && paidNow > 0 && ['Paid now', formatMoney(paidNow)],
          ]}
        />
      </SlipSection>

      <SlipSection sx={{ pb: 0 }}>
        <SlipRows
          rows={[
            ['Paid by', [PAID_BY[bill.method], bill.reference].filter(Boolean).join(', ')],
            ['Received by', bill.createdBy],
            refund && ['Refunded', `${formatMoney(refund.amount)}, ${formatPaperMoment(refund.createdAt)}`, true],
            refund?.toDeposit > 0 && ['Of that, back to the deposit', formatMoney(refund.toDeposit)],
          ]}
        />
        {bill.package?.note && !refund && <Typography sx={{ fontSize: '0.8rem', mt: 1, whiteSpace: 'pre-line' }}>{bill.package.note}</Typography>}
      </SlipSection>
    </PrintSlip>
  )
}

export default Receipt
