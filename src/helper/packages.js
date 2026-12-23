import { calculateBill, subtractMoney } from './billMath.js'

/** A package on a bill: every part at its list price. */
export const packageLines = (parts) => parts.map(({ kind, name, price, quantity }) => ({ kind, description: name, quantity: Number(quantity) || 0, unitPrice: price }))

/** What the parts cost singly, and what the package saves the patient: never less than nothing, for then they pay the parts. */
export function packageSums(parts, price) {
  const singly = calculateBill(packageLines(parts), []).subtotal
  return { singly, saves: Math.max(0, subtractMoney(singly, Number(price) || 0)) }
}

/** "2 of 3 ready", for one order of a package. */
export function sayProgress({ status, ready, count }) {
  if (status === 'CANCELLED') return 'cancelled'
  if (status === 'UNPAID') return 'to pay'
  return ready === count ? 'ready' : `${ready} of ${count} ready`
}
