// Mirrors the backend's services/hospital/report.service.js.

export const REPORTS = { income: 'Income', deposits: 'Deposits', beds: 'Beds', medicines: 'Medicines', theatre: 'Operating rooms', waiting: 'Waiting times', emergency: 'Emergency' }

export const INCOME_KINDS = {
  CONSULTATION: 'Consultations',
  SERVICE: 'Services',
  MEDICINE: 'Medicines',
  LAB: 'Lab tests',
  IMAGING: 'X-rays and scans',
  BED: 'Beds',
}

/** What the waiting report times, from the order until it was ready. */
export const READY_LABELS = {
  LAB_URGENT: 'Lab results, urgent',
  LAB: 'Lab results',
  IMAGING_URGENT: 'X-rays and scans, urgent',
  IMAGING: 'X-rays and scans',
  MEDICINES: 'Medicines',
}

/** Mirrors the backend's services/hospital/warningLimit.service.js. */
export const LIMIT_FIELDS = [
  { name: 'WAIT_MINUTES', label: 'A patient waits longer than', type: 'number', min: 5, hint: 'Minutes, from checking in' },
  { name: 'WAITING_COUNT', label: 'More patients waiting than', type: 'number', hint: 'Not called yet, for all doctors together' },
  { name: 'BEDS_PERCENT', label: 'More beds taken than', type: 'number', hint: 'Percent of all beds' },
  { name: 'LAB_MINUTES', label: 'A lab result takes longer than', type: 'number', min: 5, hint: 'Minutes, from the sample' },
]
