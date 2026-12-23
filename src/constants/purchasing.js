import { PAYMENT_METHODS } from './billing.js'

export const PURCHASE_STATUS = {
  ORDERED: { label: 'Ordered', color: 'info' },
  PART_RECEIVED: { label: 'Partly received', color: 'warning' },
  RECEIVED: { label: 'Received', color: 'success' },
  CLOSED: { label: 'Closed short', color: 'default' },
  CANCELLED: { label: 'Cancelled', color: 'default' },
}

export const SUPPLIER_FIELDS = [
  { name: 'name', label: 'Name', required: true, full: true },
  { name: 'contact', label: 'Contact person' },
  { name: 'phone', label: 'Phone', type: 'tel' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'panVat', label: 'PAN or VAT number' },
  { name: 'address', label: 'Address', full: true },
]

const amount = { name: 'amount', label: 'Amount (NPR)', type: 'number', min: 0.01, step: 0.01, required: true }

export const PAY_SUPPLIER_FIELDS = [
  amount,
  { name: 'paidOn', label: 'Paid on', type: 'date', required: true },
  { name: 'method', label: 'Paid by', type: 'select', required: true, options: Object.entries(PAYMENT_METHODS).map(([value, label]) => ({ value, label })) },
  { name: 'reference', label: 'Reference', hint: 'Cheque or transfer number' },
  { name: 'note', label: 'Note', full: true },
]

export const CREDIT_FIELDS = [
  amount,
  { name: 'paidOn', label: 'Date', type: 'date', required: true },
  { name: 'reference', label: 'Credit note number', full: true },
  { name: 'note', label: 'What for', required: true, full: true, hint: 'For example, Broken bottles sent back' },
]

export const CANCEL_PAYMENT_FIELDS = [{ name: 'reason', label: 'What was wrong', required: true, full: true, hint: 'It stays in the list, crossed out, and no longer counts' }]
export const CLOSE_ORDER_FIELDS = [{ name: 'reason', label: 'Reason', required: true, full: true, hint: 'For example, The supplier has run out' }]
export const OVER_FIELDS = [{ name: 'overReason', label: 'Reason', required: true, full: true, hint: 'For example, They sold only full cartons' }]

/** What is typed about each line of a delivery (components/purchasing/LineRow.jsx). */
export const DELIVERY_LINE_FIELDS = [
  { name: 'batchNo', label: 'Batch', type: 'text', width: 120 },
  { name: 'expiresOn', label: 'Expires', type: 'date', englishFirst: true, width: 150 },
  { name: 'quantity', label: 'Quantity', width: 95 },
  { name: 'freeQuantity', label: 'Free', width: 75 },
  { name: 'unitCost', label: 'Price for one', step: 'any', width: 115 },
]

export const INVOICE_FIELDS = [
  { name: 'invoiceNo', label: 'Invoice number' },
  { name: 'invoicedOn', label: 'Invoice date', type: 'date' },
  { name: 'discount', label: 'Discount (NPR)', type: 'number', min: 0, step: 0.01 },
  { name: 'tax', label: 'VAT (NPR)', type: 'number', min: 0, step: 0.01 },
]
