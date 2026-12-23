import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { calculateBill } from '../../helper/billMath.js'
import { sayFollowUp } from '../../helper/followUp.js'
import { sayRoom } from '../../helper/booking.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useBillingOptions } from '../../hooks/useBilling.js'
import { BAR_HEIGHT } from '../../layout/AppSidebar.jsx'
import { tokens } from '../../theme/tokens.js'
import { formatMoney } from '../../utils/format.js'
import { formatDay, formatTime } from '../../utils/hospitalTime.js'

/** What the patient pays, tax included, for those who take payments. Others see the fee before tax. */
function Fee({ visit }) {
  const fee = visit.consultationFee
  const { can } = useAuth()
  const { data } = useBillingOptions(undefined, { enabled: can('bill:create') && fee > 0 })
  const total = data && calculateBill([{ kind: 'CONSULTATION', quantity: 1, unitPrice: fee }], data.taxRules, 0).total
  const taxNote = total === undefined ? 'Before tax' : total !== fee && `${formatMoney(fee)} and tax`
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 2, mt: 2, pt: 2, borderTop: `1px solid ${tokens.line}` }}>
      <Typography variant="body2" color="textSecondary" noWrap sx={{ flexShrink: 0 }}>Consultation fee</Typography>
      <Box sx={{ textAlign: 'right' }}>
        <Typography sx={{ fontWeight: 700 }}>{fee > 0 ? formatMoney(total ?? fee) : 'Free'}</Typography>
        {fee > 0 && taxNote && <Typography variant="body2" color="textSecondary">{taxNote}</Typography>}
        {visit.followUp && <Typography variant="body2" color="textSecondary">{sayFollowUp(visit)}</Typography>}
      </Box>
    </Box>
  )
}

/**
 * The booking so far, beside the questions and always in sight. A walk-in has no
 * `startsAt`. `visit` is the fee (feeOn), `children` are the buttons, `hint` what happens next, and `refusal` why it didn't.
 */
function BookingSummary({ patient, department, doctor, visit, startsAt, isWalkIn, refusal, hint, children }) {
  const endsAt = startsAt && doctor && new Date(new Date(startsAt).getTime() + doctor.slotMinutes * 60 * 1000)
  const who = doctor && [doctor.name, doctor.department && department?.name, sayRoom(doctor.room)].filter(Boolean).join(' · ')

  return (
    <Paper
      variant="outlined"
      component="section"
      aria-label="You're booking"
      sx={{ p: 2.5, borderRadius: 4, borderColor: tokens.line, position: { lg: 'sticky' }, top: { lg: BAR_HEIGHT + 20 } }}
    >
      <Typography variant="body2" color="textSecondary" sx={{ fontWeight: 600 }}>You're booking</Typography>
      {!patient && !doctor && (
        <Typography color="textSecondary" sx={{ mt: 0.5 }}>Your choices show here as you make them.</Typography>
      )}
      {doctor && (startsAt || isWalkIn) && (
        <Typography sx={{ mt: 0.5, fontSize: '1.125rem', fontWeight: 700, lineHeight: 1.4 }}>
          {isWalkIn ? 'Now, by token number' : <>{formatDay(startsAt)}<br />{formatTime(startsAt)} – {formatTime(endsAt)}</>}
        </Typography>
      )}
      {patient && <Typography sx={{ mt: 0.5, fontWeight: 600, overflowWrap: 'anywhere' }}>{patient.name} · No. {patient.patientNo}</Typography>}
      {who && <Typography variant="body2" color="textSecondary">{who}</Typography>}
      {doctor && <Fee visit={visit} />}

      {refusal}
      <Box sx={{ display: 'grid', gap: 1, mt: 2.5 }}>{children}</Box>
      {hint && <Typography variant="body2" color="textSecondary" sx={{ mt: 1.25, textAlign: 'center' }}>{hint}</Typography>}
    </Paper>
  )
}

export default BookingSummary
