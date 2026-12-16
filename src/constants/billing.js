// Mirrors the backend's rules in services/hospital/{bill,taxRule,priceList}.service.js.

export const PAYMENT_METHODS = {
  CASH: 'Cash',
  CARD: 'Card',
  ONLINE: 'Online',
  BANK_TRANSFER: 'Bank transfer',
}

/** How a finished bill was paid: one of the above, or out of what the patient had paid in advance. */
export const PAID_BY = { ...PAYMENT_METHODS, DEPOSIT: 'Deposit' }

/** A patient's two balances. */
export const DEPOSIT_POTS = { TREATMENT: 'Treatment', MEDICINE: 'Medicines only' }

export const DEPOSIT_CHANGES = { PAID_IN: 'Paid in', USED: 'Used for', REFUNDED: 'Back from', PAID_OUT: 'Given back' }

export const TAX_SCOPES = {
  ALL: 'Everything',
  CONSULTATION: 'Consultations',
  SERVICE: 'Services',
  MEDICINE: 'Medicines',
  LAB: 'Lab tests',
  IMAGING: 'X-rays and scans',
  BED: 'Beds',
}

const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }))

export const SERVICE_FIELDS = [
  { name: 'name', label: 'Service', required: true, full: true, hint: 'For example, ECG or Registration card' },
  { name: 'price', label: 'Price (NPR)', type: 'number', min: 0, step: 0.01, required: true, hint: 'Before tax' },
]

export const TAX_FIELDS = [
  { name: 'name', label: 'Tax name', required: true, hint: 'As it should appear on the receipt, for example VAT' },
  { name: 'ratePercent', label: 'Rate (%)', type: 'number', min: 0, step: 0.01, required: true },
  { name: 'appliesTo', label: 'Applies to', type: 'select', options: toOptions(TAX_SCOPES), required: true, full: true, hint: 'Medicines with a price printed on the pack are never taxed' },
]

export const REASON_FIELD = { name: 'reason', label: 'Reason', required: true, full: true }

const KEEP = 'KEEP'

/**
 * How the money of a bill goes back. What came out of the deposit returns there by
 * itself; the rest is handed over, or kept as a deposit for a registered patient.
 */
export function refundMethodField(bill) {
  if (bill.method === 'DEPOSIT') return null
  const keep = bill.patient ? [{ value: KEEP, label: "Keep it as the patient's deposit" }] : []
  return { name: 'method', label: 'Given back by', type: 'select', options: [...toOptions(PAYMENT_METHODS), ...keep], required: true }
}

export const toRefund = ({ method, ...values }) => (method === KEEP ? { ...values, keepAsDeposit: true } : { ...values, method })

export const DEPOSIT_FIELDS = [
  { name: 'treatment', label: 'For treatment (NPR)', type: 'number', min: 0, step: 0.01, hint: 'Pays for anything' },
  { name: 'medicine', label: 'For medicines (NPR)', type: 'number', min: 0, step: 0.01, hint: 'Pays for medicines only' },
]

export const GIVE_BACK_FIELDS = [
  { name: 'pot', label: 'From the deposit for', type: 'select', options: toOptions(DEPOSIT_POTS), required: true },
  { name: 'amount', label: 'Amount (NPR)', type: 'number', min: 0, step: 0.01, required: true },
  { name: 'method', label: 'Given back by', type: 'select', options: toOptions(PAYMENT_METHODS), required: true },
  { name: 'reason', label: 'Reason', hint: 'Optional' },
]

export const SETUP_STATUS = {
  true: { label: 'In use', color: 'success' },
  false: { label: 'Turned off', color: 'default' },
}
