import { coveredBy } from './billMath.js'

/** What a payment form starts with. A deposit is there to be used, so it is, unless the desk says otherwise. */
export const NEW_PAYMENT = { method: 'CASH', reference: '', useDeposit: true }

/** How much of this bill comes out of the deposit, as chosen. */
export const depositUsed = (value, deposit, sums) => (value.useDeposit ? coveredBy(deposit, sums) : 0)

/** The payment's part of a request. */
export const toPayment = (value, deposit, sums) => {
  const fromDeposit = depositUsed(value, deposit, sums)
  return {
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
