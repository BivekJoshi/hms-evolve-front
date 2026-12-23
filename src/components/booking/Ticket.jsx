import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { PrintSlip, SlipRows, SlipSection } from '../common/PrintSlip.jsx'
import QrCode from '../common/QrCode.jsx'
import { GENDER_LABELS, showCode } from '../../constants/booking.js'
import { sayPaperFollowUp } from '../../helper/followUp.js'
import { fonts } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'
import { describeAge, formatPaperWeekday, formatTime } from '../../utils/hospitalTime.js'

function feeText({ paidBill, paymentDue, amountDue }) {
  if (paidBill) return `Paid, bill ${paidBill.billNo}`
  return paymentDue ? `${formatMoney(amountDue)}, not paid` : null
}

/** What the patient takes away. The QR code holds only the booking code. */
function Ticket({ appointment, hospital }) {
  const { patient, doctor, department, status, tokenNo, isWalkIn, paymentDue } = appointment
  const place = department?.name ?? doctor.specialty
  const fee = feeText(appointment)
  const followUp = sayPaperFollowUp(appointment)

  return (
    <PrintSlip label="Appointment ticket" hospital={hospital}>
      {tokenNo && (
        <SlipSection sx={{ textAlign: 'center' }}>
          <Typography sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>Token number</Typography>
          <Typography sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: '3.5rem', lineHeight: 1 }}>{tokenNo}</Typography>
        </SlipSection>
      )}

      <SlipSection>
        <SlipRows
          rows={[
            ['Patient', patient.name],
            ['Patient no.', patient.patientNo],
            ['Age / gender', [describeAge(patient), GENDER_LABELS[patient.gender]].filter(Boolean).join(' / ')],
            ['Doctor', doctor.name],
            doctor.room && ['Room', doctor.room],
            place && ['Department', place],
            ['Date', formatPaperWeekday(appointment.startsAt)],
            ['Time', isWalkIn ? 'Walk-in, by token' : formatTime(appointment.startsAt)],
            fee && ['Fee', fee],
          ]}
        />
        {followUp && <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', mt: 0.5 }}>{followUp}</Typography>}
      </SlipSection>

      <SlipSection sx={{ textAlign: 'center', pb: 0 }}>
        <QrCode value={appointment.bookingCode} />
        <Typography sx={{ fontFamily: fonts.mono, fontSize: '1.25rem', fontWeight: 600, letterSpacing: '0.08em' }}>
          {showCode(appointment.bookingCode)}
        </Typography>
        <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>Booking code</Typography>
        {tokenNo && <Typography sx={{ fontSize: '0.8rem', color: 'text.secondary', mt: 0.5 }}>Please wait until your token number is called.</Typography>}
      </SlipSection>
      {status === 'BOOKED' && (
        <Box component="ol" sx={{ m: 0, mt: 1.5, pl: 2.5, fontSize: '0.8rem', lineHeight: 1.6, color: 'text.secondary' }}>
          <li>Come a little before your time.</li>
          <li>Show this code at the front desk{paymentDue && ', and pay the fee'}.</li>
          <li>You get a token number. Wait until it is called.</li>
        </Box>
      )}
    </PrintSlip>
  )
}

export default Ticket
