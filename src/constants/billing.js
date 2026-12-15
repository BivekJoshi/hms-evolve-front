// Mirrors the backend's rules in services/hospital/{bill,taxRule,priceList}.service.js.

export const PAYMENT_METHODS = {
  CASH: 'Cash',
  CARD: 'Card',
  ONLINE: 'Online',
  BANK_TRANSFER: 'Bank transfer',
}

export const TAX_SCOPES = {
  ALL: 'Everything',
  CONSULTATION: 'Consultations',
  SERVICE: 'Services',
  MEDICINE: 'Medicines',
  LAB: 'Lab tests',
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

export const REFUND_FIELDS = [
  { name: 'method', label: 'Given back by', type: 'select', options: toOptions(PAYMENT_METHODS), required: true },
  { name: 'reason', label: 'Reason', required: true, full: true },
]

export const SETUP_STATUS = {
  true: { label: 'In use', color: 'success' },
  false: { label: 'Turned off', color: 'default' },
}
