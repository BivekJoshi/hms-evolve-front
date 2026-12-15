// Mirrors the backend's rules in services/hospital/{medicine,stock,pharmacy}.service.js.
import { PAYMENT_METHODS } from './billing.js'

export const MEDICINE_FORMS = {
  TABLET: 'Tablet',
  CAPSULE: 'Capsule',
  SYRUP: 'Syrup',
  INJECTION: 'Injection',
  CREAM: 'Cream',
  DROPS: 'Drops',
  INHALER: 'Inhaler',
  OTHER: 'Other',
}

export const SALE_RULES = {
  ANYONE: 'Anyone',
  PRESCRIPTION: 'With a prescription',
  CONTROLLED: 'Controlled: not sold here',
}

export const PRESCRIPTION_STATUS = {
  WAITING: { label: 'Waiting', color: 'warning' },
  PART: { label: 'Part given', color: 'info' },
  DONE: { label: 'Done', color: 'success' },
}

export const STOCK_CHANGES = {
  RECEIVED: 'Delivery',
  GIVEN_OUT: 'Given out',
  RETURNED: 'Returned',
  CORRECTED: 'Count corrected',
  WRITTEN_OFF: 'Written off',
}

const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }))

/** Choices are text in the form; toMedicinePayload() turns them into what the backend wants. */
export const MEDICINE_FIELDS = [
  { name: 'name', label: 'Name', required: true, hint: 'For example, Paracetamol' },
  { name: 'strength', label: 'Strength', hint: 'For example, 500 mg' },
  { name: 'form', label: 'Form', type: 'select', options: toOptions(MEDICINE_FORMS), required: true },
  { name: 'price', label: 'Price for one (NPR)', type: 'number', min: 0, step: 0.01, required: true, hint: 'One tablet, one bottle, one tube' },
  {
    name: 'pricePrinted',
    label: 'Is this price printed on the pack?',
    type: 'select',
    options: [
      { value: 'true', label: 'Yes: it is final, no tax is added' },
      { value: 'false', label: 'No: it is our price, our taxes are added' },
    ],
    required: true,
    full: true,
  },
  { name: 'saleRule', label: 'Who may buy it', type: 'select', options: toOptions(SALE_RULES), required: true },
  { name: 'lowStockAt', label: 'Warn when this many are left', type: 'number', min: 0, required: true },
]

export const NEW_MEDICINE = { form: 'TABLET', saleRule: 'PRESCRIPTION', lowStockAt: 0 }

export const toMedicinePayload = (values) => ({ ...values, pricePrinted: values.pricePrinted === 'true' })

export const DELIVERY_FIELDS = [
  { name: 'batchNo', label: 'Batch number', required: true, hint: 'Printed on the pack' },
  { name: 'expiresOn', label: 'Expiry date', type: 'date', required: true, hint: 'If only a month is printed, use its last day' },
  { name: 'quantity', label: 'How many', type: 'number', min: 1, required: true, hint: 'Counted in tablets, bottles or tubes, like the price' },
  { name: 'unitCost', label: 'Cost for one (NPR)', type: 'number', min: 0, step: 0.01, hint: 'Optional' },
]

export const CORRECTION_FIELDS = [
  { name: 'counted', label: 'How many are really there', type: 'number', min: 0, required: true },
  { name: 'reason', label: 'Reason', required: true, hint: 'For example, Monthly count' },
]

export const WRITE_OFF_FIELDS = [
  { name: 'quantity', label: 'How many to take off', type: 'number', min: 1, required: true },
  { name: 'reason', label: 'Reason', required: true, hint: 'For example, Expired or Broken' },
]

export const RETURN_FIELDS = [
  {
    name: 'backToStock',
    label: 'Can the medicines be sold again?',
    type: 'select',
    options: [
      { value: 'true', label: 'Yes: unopened, put them back on the shelf' },
      { value: 'false', label: 'No: throw them away' },
    ],
    required: true,
    full: true,
  },
  { name: 'method', label: 'Money given back by', type: 'select', options: toOptions(PAYMENT_METHODS), required: true },
  { name: 'reason', label: 'Reason', required: true },
]

/** "Paracetamol 500 mg" */
export const fullName = ({ name, strength }) => [name, strength].filter(Boolean).join(' ')
