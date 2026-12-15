import { calculateBill, coveredBy, percentOf } from './billMath.js'

/** What a payment form starts with. A deposit is there to be used, so it is, unless the desk says otherwise. */
export const NEW_PAYMENT = { method: 'CASH', reference: '', useDeposit: true, insuranceId: null }

/**
 * The discount that comes with the chosen insurance, if it still gives one.
 * `insurances` are what billing-options offers for this patient.
 */
export function insuranceDiscount(value, insurances = [], lines) {
  const insurance = insurances.find((item) => item.id === value.insuranceId)
  return insurance ? percentOf(calculateBill(lines, []).subtotal, insurance.discountPercent) : 0
}

/** How much of this bill comes out of the deposit, as chosen. */
export const depositUsed = (value, deposit, sums) => (value.useDeposit ? coveredBy(deposit, sums) : 0)

/** The payment's part of a request. */
export const toPayment = (value, deposit, sums) => {
  const fromDeposit = depositUsed(value, deposit, sums)
  return {
    ...(value.insuranceId && { insuranceId: value.insuranceId }),
    ...(fromDeposit > 0 && { fromDeposit }),
    ...((fromDeposit === 0 || fromDeposit < sums.total) && { method: value.method, reference: value.reference.trim() }),
    expectedTotal: sums.total,
  }
}

/** What a deposit form starts with. */
export const NEW_DEPOSIT = { treatment: '', medicine: '', method: 'CASH', reference: '' }

export const isPayingIn = ({ treatment, medicine }) => Number(treatment) > 0 || Number(medicine) > 0

export const toDepositPayment = ({ treatment, medicine, method, reference }, requestKey) => ({
  treatment: Number(treatment) || 0,
  medicine: Number(medicine) || 0,
  method,
  reference: reference.trim(),
  requestKey,
})
