// Mirrors the backend's rules in services/hospital/{package,packageSale}.service.js.

export const PACKAGE_FIELDS = [
  { name: 'name', label: 'Name', required: true, hint: 'For example, Whole body check-up' },
  { name: 'price', label: 'Price for everything (NPR)', type: 'number', min: 0, step: 0.01, required: true, hint: 'Before tax' },
  { name: 'note', label: 'Note for the patient', full: true, multiline: true, minRows: 2, hint: 'Optional. It is printed on the receipt, such as what to do before the tests.' },
]

/** What a package is made of, by the kind of line it is on a bill. */
export const PART_KINDS = {
  LAB: { one: 'lab test', many: 'Lab tests' },
  IMAGING: { one: 'X-ray or scan', many: 'X-rays and scans' },
  SERVICE: { one: 'service', many: 'Other services' },
}

export const PACKAGE_STATUS = {
  READY: { label: 'All results ready', color: 'success' },
  STARTED: { label: 'Under way', color: 'info' },
  WAITING: { label: 'Not started', color: 'warning' },
  NOTHING_TO_WAIT_FOR: { label: 'Sold', color: 'default' },
  CANCELLED: { label: 'Tests cancelled', color: 'default' },
  REFUNDED: { label: 'Refunded', color: 'error' },
}
