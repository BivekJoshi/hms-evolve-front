import { CONSULTATION_FIELDS } from '../constants/visit.js'

const MEDICINE_PARTS = ['name', 'dose', 'frequency', 'duration', 'instructions']

/** Names this open form, so the server can tell its repeated save from another window's. Not secret. */
export const newEditorId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (byte) => byte.toString(16).padStart(2, '0')).join('')

let lastKey = 0

/** A row for the prescription editor. `key` only tells rows apart on screen. */
export function newMedicine(from) {
  lastKey += 1
  return {
    key: lastKey,
    ...Object.fromEntries(MEDICINE_PARTS.map((part) => [part, from?.[part] ?? ''])),
    quantity: String(from?.quantity ?? ''),
    medicineId: from?.medicineId ?? null, // set when picked from the medicine list
  }
}

/** What the form starts with: the saved draft, or blank. */
export const toFormValues = (consultation) => ({
  ...Object.fromEntries(CONSULTATION_FIELDS.map(({ name }) => [name, consultation?.[name] ?? ''])),
  followUpOn: consultation?.followUpOn ?? '',
})

/** The notes and prescription as they are sent, without empty rows. Also how the form tells whether anything changed. */
export const toPayload = (values, medicines) => ({
  ...values,
  medicines: medicines
    .map((row) => ({
      ...Object.fromEntries(MEDICINE_PARTS.map((part) => [part, row[part].trim()])),
      quantity: row.quantity,
      medicineId: row.medicineId,
    }))
    .filter((row) => Object.values(row).some(Boolean)),
})
