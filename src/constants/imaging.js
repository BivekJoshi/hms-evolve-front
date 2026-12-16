// Mirrors the backend's rules in services/hospital/imaging{Study,Order,Work}.service.js.

export const IMAGING_KINDS = { XRAY: 'X-ray', ULTRASOUND: 'Ultrasound', CT: 'CT scan', MRI: 'MRI', MAMMOGRAM: 'Mammogram', ECHO: 'Echocardiogram', OTHER: 'Other' }

export const IMAGING_STATUS = {
  UNPAID: { label: 'To pay', color: 'error' },
  WAITING: { label: 'Waiting for pictures', color: 'warning' },
  TAKEN: { label: 'Waiting for report', color: 'info' },
  DONE: { label: 'Done', color: 'success' },
  CANCELLED: { label: 'Cancelled', color: 'default' },
}

/** A visit's X-rays and scans on the appointment list. */
export const IMAGING_PROGRESS = {
  TO_PAY: { label: 'X-ray to pay', color: 'error' },
  IN_LAB: { label: 'In radiology', color: 'info' },
  READY: { label: 'Report ready', color: 'success' },
}

export const STUDY_FIELDS = [
  { name: 'name', label: 'Examination', required: true, full: true, hint: 'For example, Chest X-ray or Ultrasound, abdomen' },
  { name: 'kind', label: 'Kind', type: 'select', required: true, options: Object.entries(IMAGING_KINDS).map(([value, label]) => ({ value, label })) },
  { name: 'price', label: 'Price (NPR)', type: 'number', min: 0, step: 0.01, required: true, hint: 'Before tax' },
  { name: 'preparation', label: 'What the patient does beforehand', full: true, hint: 'For example, Nothing to eat for 6 hours' },
]

export const PICTURE_FIELDS = [{ name: 'note', label: 'Note for whoever reads the pictures', full: true, hint: 'Optional. For example, Patient could not stand' }]

export const REPORT_FIELDS = [
  { name: 'findings', label: 'What the pictures show', required: true, full: true, multiline: true, minRows: 6 },
  { name: 'impression', label: 'Conclusion', required: true, full: true, multiline: true, minRows: 2 },
  { name: 'readBy', label: 'Read by', full: true, hint: 'The radiologist, if someone else is typing. It is printed on the report.' },
]

export const CORRECTION_FIELD = { name: 'reason', label: 'Why it is corrected', required: true, full: true }
