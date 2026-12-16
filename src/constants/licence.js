// Mirrors the backend's rules in services/hospital/licence.service.js.

const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }))

export const LICENCE_KINDS = {
  HOSPITAL: 'Hospital',
  PHARMACY: 'Pharmacy',
  LABORATORY: 'Laboratory',
  RADIOLOGY: 'X-ray and radiation',
  CONTROLLED_MEDICINES: 'Controlled medicines',
  BLOOD_BANK: 'Blood bank',
  WASTE: 'Medical waste',
  FIRE_SAFETY: 'Fire safety',
  OTHER: 'Other',
}

/** How a licence stands today. */
export const LICENCE_STATE = {
  VALID: { label: 'Valid', color: 'success' },
  SOON: { label: 'Renew soon', color: 'warning' },
  EXPIRED: { label: 'Ran out', color: 'error' },
}

export const LICENCE_ENDS = { RENEWED: 'Renewed', SUSPENDED: 'Suspended', CANCELLED: 'Cancelled', GIVEN_UP: 'No longer needed', MISTAKE: 'Written down by mistake' }

/** What a new licence and a renewal both need. */
export const RENEWAL_FIELDS = [
  { name: 'number', label: 'Licence number', required: true },
  { name: 'authority', label: 'Given by', required: true, hint: 'For example, Department of Drug Administration' },
  { name: 'issuedOn', label: 'Given on', type: 'date', required: true },
  { name: 'expiresOn', label: 'Valid until', type: 'date', hint: 'Leave empty if it never runs out' },
  { name: 'note', label: 'Note', full: true },
  { name: 'file', label: 'Choose a scan', type: 'file', full: true, hint: 'A photo or PDF, if you have one' },
]

export const LICENCE_FIELDS = [{ name: 'kind', label: 'What it is for', type: 'select', options: toOptions(LICENCE_KINDS), required: true, full: true }, ...RENEWAL_FIELDS]

const { RENEWED: _renewed, ...reasons } = LICENCE_ENDS

export const END_LICENCE_FIELDS = [
  { name: 'endedAs', label: 'Why', type: 'select', options: toOptions(reasons), required: true, full: true },
  { name: 'note', label: 'Note', full: true },
]
