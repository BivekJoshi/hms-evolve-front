// Mirrors the backend's services/hospital/cleaning.service.js.

export const CLEANING_KINDS = { BED: 'A bed', SPILL: 'Something was spilled', ROUND: 'Daily round', OTHER: 'Something else' }

export const CLEANING_STATUS = {
  TO_DO: { label: 'To clean', color: 'warning' },
  DOING: { label: 'Being cleaned', color: 'info' },
  DONE: { label: 'Cleaned', color: 'success' },
  CANCELLED: { label: 'Not needed', color: 'default' },
}

const isBed = (values) => values.kind === 'BED'
const isPlace = (values) => Boolean(values.kind) && !isBed(values)

/** `wards` with their beds, from the backend. */
export const askCleaningFields = (wards) => [
  { name: 'kind', label: 'What for', type: 'select', required: true, full: true, options: Object.entries(CLEANING_KINDS).map(([value, label]) => ({ value, label })) },
  { name: 'bedId', label: 'Bed', type: 'choice', required: true, full: true, when: isBed, options: wards.flatMap((ward) => ward.beds.map((bed) => ({ value: String(bed.id), label: `Bed ${bed.name}, ${ward.name}`, group: ward.name }))) },
  { name: 'wardId', label: 'Ward', type: 'choice', full: true, when: isPlace, options: wards.map(({ id, name }) => ({ value: String(id), label: name })), hint: 'Blank if it is not in a ward' },
  { name: 'place', label: 'Where', full: true, when: isPlace, hint: 'For example, Toilet on the first floor' },
  { name: 'note', label: 'Note', full: true, hint: 'For example, Wear gloves. No names of patients, and no illness' },
  { name: 'isUrgent', label: 'At once', type: 'checkbox', full: true },
]

/** Only what goes with the kind that was chosen in the end. */
export const cleaningPayload = ({ kind, bedId, wardId, place, note, isUrgent }) => ({ kind, note, isUrgent, ...(kind === 'BED' ? { bedId: Number(bedId) } : { place, ...(wardId && { wardId: Number(wardId) }) }) })

export const CLEANED_FIELDS = [{ name: 'result', label: 'Note', full: true, hint: 'Optional. For example, The mattress is torn' }]
export const NOT_NEEDED_FIELDS = [{ name: 'reason', label: 'Why', required: true, full: true }]
