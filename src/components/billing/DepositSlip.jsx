import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { PrintSlip, SlipRows, SlipSection } from '../common/PrintSlip.jsx'
import { DEPOSIT_POTS, PAYMENT_METHODS } from '../../constants/billing.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

/** For the patient: money paid in, or given back. `entries` are those with one receipt number. Only on paper. */
function DepositSlip({ hospital, patient, entries }) {
  const [first] = entries
  const isPaidIn = first.change === 'PAID_IN'
  const total = entries.reduce((sum, entry) => sum + Math.round(Math.abs(entry.amount) * 100), 0) / 100

  return (
    <Box sx={{ display: 'none', '@media print': { display: 'block' } }}>
      <PrintSlip label={isPaidIn ? 'Deposit receipt' : 'Deposit given back'} heading={hospital.name}>
        <Typography sx={{ textAlign: 'center', fontSize: '0.8rem', mt: -1.5, pb: 1.5 }}>
          {[hospital.address, hospital.phone].filter(Boolean).join(' · ')}
          {hospital.panVat && <Box component="span" sx={{ display: 'block' }}>PAN / VAT: {hospital.panVat}</Box>}
        </Typography>
        <SlipSection>
          <SlipRows
            rows={[
              ['Deposit receipt no.', first.receiptNo],
              ['Date', `${formatDay(first.createdAt)}, ${formatTime(first.createdAt)}`],
              ['Patient', `${patient.name} (no. ${patient.patientNo})`],
            ]}
          />
        </SlipSection>
        <SlipSection>
          <SlipRows
            rows={[
              ...entries.map((entry) => [DEPOSIT_POTS[entry.pot], formatMoney(Math.abs(entry.amount))]),
              [isPaidIn ? 'Paid in' : 'Given back', formatMoney(total), true],
            ]}
          />
        </SlipSection>
        <SlipSection sx={{ pb: 0 }}>
          <SlipRows
            rows={[
              ['By', [PAYMENT_METHODS[first.method], first.reference].filter(Boolean).join(', ')],
              [isPaidIn ? 'Received by' : 'Given by', first.createdBy],
            ]}
          />
          {isPaidIn && <Typography sx={{ fontSize: '0.8rem', mt: 1.5 }}>This is a deposit, not a bill. It is used for treatment here, and what is left can be given back.</Typography>}
        </SlipSection>
      </PrintSlip>
    </Box>
  )
}

export default DepositSlip
