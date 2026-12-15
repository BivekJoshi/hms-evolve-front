/**
 * What a bill comes to, to show the total before the money is taken. The same
 * sums as utils/billMath.js in the backend, which decides: it refuses a payment
 * for any other total. Change both together.
 *
 * Whole paisa throughout, because fractions of a rupee don't add up exactly in
 * floating point.
 */
const toPaisa = (rupees) => Math.round(Number(rupees) * 100)
const toRupees = (paisa) => paisa / 100
const sum = (items) => items.reduce((total, item) => total + item, 0)

export function calculateBill(lines, rules, discount = 0) {
  const amount = (line) => toPaisa(line.unitPrice) * line.quantity

  const subtotal = sum(lines.map(amount))
  const off = toPaisa(discount)

  const taxable = { ALL: 0 }
  let before = 0
  for (const kind of ['CONSULTATION', 'SERVICE', 'MEDICINE', 'LAB']) {
    const size = sum(lines.filter((line) => line.kind === kind && !line.taxIncluded).map(amount))
    // Rounding the running total, not each share, makes the shares add up to the discount.
    const share = (upTo) => (subtotal ? Math.round((off * upTo) / subtotal) : 0)
    taxable[kind] = size - (share(before + size) - share(before))
    taxable.ALL += taxable[kind]
    before += size
  }

  const taxes = rules
    .filter((rule) => taxable[rule.appliesTo] > 0 && rule.ratePercent > 0)
    .map((rule) => ({
      name: rule.name,
      ratePercent: rule.ratePercent,
      paisa: Math.round((taxable[rule.appliesTo] * Math.round(rule.ratePercent * 100)) / 10_000),
    }))

  return {
    subtotal: toRupees(subtotal),
    discount: toRupees(off),
    taxes: taxes.map(({ paisa, ...tax }) => ({ ...tax, amount: toRupees(paisa) })),
    total: toRupees(subtotal - off + sum(taxes.map((tax) => tax.paisa))),
  }
}

/**
 * Names one payment, so sending it twice (a double click, a retry after the
 * connection dropped) charges once. getRandomValues rather than randomUUID, which
 * browsers withhold from pages served over plain http on a hospital's own network.
 */
export const newRequestKey = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
