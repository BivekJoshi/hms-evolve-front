import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { PrintSlip, SlipRows, SlipSection } from '../common/PrintSlip.jsx'
import { PAYMENT_METHODS } from '../../constants/billing.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

const moment = (value) => `${formatDay(value)}, ${formatTime(value)}`

/** A paid bill, for the patient. */
function Receipt({ bill }) {
  const { seller, patient, refund } = bill

  return (
    <PrintSlip label="Receipt" heading={seller.name}>
      {(seller.address || seller.phone || seller.panVat) && (
        <Typography sx={{ textAlign: 'center', fontSize: '0.8rem', color: 'text.secondary', mt: -1.5, pb: 1.5 }}>
          {[seller.address, seller.phone].filter(Boolean).join(' · ')}
          {seller.panVat && <Box component="span" sx={{ display: 'block' }}>PAN / VAT: {seller.panVat}</Box>}
        </Typography>
      )}
      <SlipSection>
        <SlipRows
          rows={[
            ['Bill no.', bill.billNo],
            ['Date', moment(bill.createdAt)],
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
          ]}
        />
      </SlipSection>

      <SlipSection sx={{ pb: 0 }}>
        <SlipRows
          rows={[
            ['Paid by', [PAYMENT_METHODS[bill.method], bill.reference].filter(Boolean).join(', ')],
            ['Received by', bill.createdBy],
            refund && ['Refunded', `${formatMoney(refund.amount)}, ${moment(refund.createdAt)}`, true],
          ]}
        />
      </SlipSection>
    </PrintSlip>
  )
}

export default Receipt
