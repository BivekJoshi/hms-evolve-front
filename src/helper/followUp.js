import { formatMoney } from '../utils/format.js'
import { formatPaperDay, formatShortDay } from '../utils/hospitalTime.js'

// What a visit costs when the patient comes back to the same doctor within the days that are set
// for it. The backend works it out (services/hospital/followUp.service.js); a visit then has
// `followUp`: the earlier one, with the full fee for as long as neither is settled.

const priceOf = ({ consultationFee, followUp, paymentDue, amountDue }) => {
  if (!followUp.fullFee) return ''
  const withTax = paymentDue && amountDue !== consultationFee
  return `: ${consultationFee > 0 ? formatMoney(consultationFee) : 'free'} instead of ${formatMoney(followUp.fullFee)}${withTax ? ', before tax' : ''}`
}

/** "Follow-up of 12 Dec: NPR 100 instead of NPR 500", or null for any other visit. */
export const sayFollowUp = (visit) => (visit.followUp ? `Follow-up of ${formatShortDay(visit.followUp.startsAt)}${priceOf(visit)}` : null)

/** The same on paper, where dates are in both calendars. */
export const sayPaperFollowUp = (visit) => (visit.followUp ? `Follow-up of ${formatPaperDay(visit.followUp.startsAt)}${priceOf(visit)}` : null)

/** The fee and `followUp` of a visit that isn't booked yet. `followUps` are the patient's, from useFollowUps(). */
export function feeOn(doctor, followUps, day) {
  const found = followUps?.find((item) => item.doctorId === doctor.id && day <= item.until)
  return found ? { consultationFee: found.fee, followUp: found } : { consultationFee: doctor.consultationFee, followUp: null }
}

/** "NPR 100 within 7 days", for a doctor's settings. */
export const describeFollowUps = ({ followUpDays, followUpFee }) =>
  followUpDays ? `${followUpFee > 0 ? formatMoney(followUpFee) : 'Free'} within ${followUpDays === 1 ? 'a day' : `${followUpDays} days`}` : null
