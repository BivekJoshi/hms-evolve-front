// Mirrors the backend's rules in services/hospital/{vitals,consultation}.service.js.

const reading = (name, label, step = 1) => ({ name, label, type: 'number', min: 0, step })

export const VITALS_FIELDS = [
  reading('systolic', 'Blood pressure, upper'),
  reading('diastolic', 'Blood pressure, lower'),
  reading('pulse', 'Pulse (per minute)'),
  reading('temperature', 'Temperature (°F)', 0.1),
  reading('oxygen', 'Oxygen (%)'),
  reading('weight', 'Weight (kg)', 0.1),
]

export const ALLERGY_FIELDS = [
  { name: 'substance', label: 'Allergic to', required: true, hint: 'For example, Penicillin' },
  { name: 'reaction', label: 'What happens', hint: 'For example, Rash' },
]

export const NOTE_FIELDS = [{ name: 'text', label: 'Note', required: true, full: true, multiline: true, minRows: 4 }]

/** What the doctor writes, in order. */
export const CONSULTATION_FIELDS = [
  { name: 'complaint', label: 'Complaint', minRows: 2 },
  { name: 'findings', label: 'Findings', minRows: 3 },
  { name: 'diagnosis', label: 'Diagnosis', minRows: 2 },
  { name: 'advice', label: 'Advice to the patient', minRows: 2 },
]

/** Offered while typing; anything else can be written too. */
export const FREQUENCIES = ['Once a day', 'Twice a day', 'Three times a day', 'Four times a day', 'At bedtime', 'When needed']

/** "120/80 mmHg" and so on: `[label, text]` for each reading taken. */
export const describeVitals = (vitals) =>
  [
    vitals.systolic && ['Blood pressure', `${vitals.systolic}/${vitals.diastolic} mmHg`],
    vitals.pulse && ['Pulse', `${vitals.pulse} /min`],
    vitals.temperature && ['Temperature', `${vitals.temperature} °F`],
    vitals.oxygen && ['Oxygen', `${vitals.oxygen}%`],
    vitals.weight && ['Weight', `${vitals.weight} kg`],
  ].filter(Boolean)

/** "1 tablet, Twice a day, 5 days, 10 in all" */
export const describeDose = (medicine) =>
  [medicine.dose, medicine.frequency, medicine.duration, medicine.quantity && `${medicine.quantity} in all`].filter(Boolean).join(', ')
