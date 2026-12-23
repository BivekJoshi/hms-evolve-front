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

/** `medicineTotal` is the medicines' part of the total: as much as a deposit for medicines may pay. */
export function calculateBill(lines, rules, discount = 0) {
  const amount = (line) => toPaisa(line.unitPrice) * line.quantity

  const subtotal = sum(lines.map(amount))
  const off = toPaisa(discount)

  const taxable = { ALL: 0 }
  let before = 0
  for (const kind of ['CONSULTATION', 'SERVICE', 'MEDICINE', 'LAB', 'IMAGING', 'BED']) {
    const size = sum(lines.filter((line) => line.kind === kind && !line.taxIncluded).map(amount))
    // Rounding the running total, not each share, makes the shares add up to the discount.
    const share = (upTo) => (subtotal ? Math.round((off * upTo) / subtotal) : 0)
    taxable[kind] = size - (share(before + size) - share(before))
    taxable.ALL += taxable[kind]
    before += size
  }

  const taxOn = (paisa, rule) => Math.round((paisa * Math.round(rule.ratePercent * 100)) / 10_000)
  const taxes = rules
    .filter((rule) => taxable[rule.appliesTo] > 0 && rule.ratePercent > 0)
    .map((rule) => ({
      name: rule.name,
      ratePercent: rule.ratePercent,
      paisa: taxOn(taxable[rule.appliesTo], rule),
    }))
  const total = subtotal - off + sum(taxes.map((tax) => tax.paisa))

  const medicines = sum(lines.filter((line) => line.kind === 'MEDICINE').map(amount))
  const medicineTaxes = rules.filter((rule) => ['ALL', 'MEDICINE'].includes(rule.appliesTo)).map((rule) => taxOn(taxable.MEDICINE, rule))
  const medicineTotal = medicines - (subtotal ? Math.round((off * medicines) / subtotal) : 0) + sum(medicineTaxes)

  return {
    subtotal: toRupees(subtotal),
    discount: toRupees(off),
    taxes: taxes.map(({ paisa, ...tax }) => ({ ...tax, amount: toRupees(paisa) })),
    total: toRupees(total),
    medicineTotal: toRupees(Math.min(medicineTotal, total)),
  }
}

/** As much of a bill as the patient's deposit can pay. `deposit` is `{ TREATMENT, MEDICINE }`, or null. */
export function coveredBy(deposit, { total, medicineTotal }) {
  if (!deposit) return 0
  const medicine = Math.min(toPaisa(deposit.MEDICINE), toPaisa(medicineTotal))
  return toRupees(medicine + Math.min(toPaisa(deposit.TREATMENT), toPaisa(total) - medicine))
}

/** `percent` (two decimals at most) of an amount, to the paisa. */
export const percentOf = (rupees, percent) => toRupees(Math.round((toPaisa(rupees) * Math.round(percent * 100)) / 10_000))

/** What a line of an order or a delivery comes to. A price for one has four decimals at most: a box of 100 for 123.45 is 1.2345 for one. */
export const costOf = ({ quantity, unitCost }) => toRupees(Math.round((quantity * Math.round(unitCost * 10_000)) / 100))

/** `a - b`, exact to the paisa. */
export const subtractMoney = (a, b) => toRupees(toPaisa(a) - toPaisa(b))

/**
 * Names one payment, so sending it twice (a double click, a retry after the
 * connection dropped) charges once. getRandomValues rather than randomUUID, which
 * browsers withhold from pages served over plain http on a hospital's own network.
 */
export const newRequestKey = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
