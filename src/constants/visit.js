// Mirrors the backend's rules in services/hospital/{vitals,consultation}.service.js.

const reading = (name, label, step = 1) => ({ name, label, type: 'number', min: 0, step })

export const VITALS_FIELDS = [
  reading('systolic', 'Blood pressure, upper'),
  reading('diastolic', 'Blood pressure, lower'),
  reading('pulse', 'Pulse (per minute)'),
  reading('temperature', 'Temperature (°F)', 0.1),
  reading('oxygen', 'Oxygen (%)'),
  reading('respiration', 'Breaths (per minute)'),
  { ...reading('pain', 'Pain (0 to 10)'), hint: '0 is none' },
  reading('weight', 'Weight (kg)', 0.1),
  reading('height', 'Height (cm)', 0.1),
]

/** Offered while typing. The server knows the first ones as whole groups (config/medicineSafety.js there) and warns about every medicine in them. */
const ALLERGIES = ['Penicillin', 'Cephalosporin', 'Sulfa', 'NSAID', 'Quinolone', 'Macrolide', 'Aminoglycoside', 'Aspirin', 'Lidocaine', 'Iodine', 'Latex', 'Eggs', 'Peanuts', 'Seafood', 'Dust']

export const ALLERGY_FIELDS = [
  { name: 'substance', label: 'Allergic to', required: true, suggestions: ALLERGIES, hint: 'For example, Penicillin' },
  { name: 'reaction', label: 'What happens', hint: 'For example, Rash' },
  { name: 'isSevere', label: 'It was life-threatening', type: 'checkbox', full: true, hint: 'It can then neither be prescribed nor given out here' },
]

export const TEMPLATE_FIELDS = [
  { name: 'name', label: 'Name', required: true, full: true, hint: 'For example, Fever in children' },
  { name: 'isShared', label: 'The other doctors here may use it too', type: 'checkbox', full: true },
]

export const NOTE_FIELDS = [{ name: 'text', label: 'Note', required: true, full: true, multiline: true, minRows: 4 }]

/** What the doctor writes, in order. */
export const CONSULTATION_FIELDS = [
  { name: 'complaint', label: 'Complaint', minRows: 2 },
  { name: 'findings', label: 'Findings', minRows: 3 },
  { name: 'diagnosis', label: 'Diagnosis', minRows: 2 },
  { name: 'advice', label: 'Advice to the patient', minRows: 2 },
]

/** What a doctor writes on a round, and in the summary a patient goes home with. Kept in the same places. */
export const ROUND_FIELDS = [
  { name: 'findings', label: 'How the patient is', minRows: 3 },
  { name: 'diagnosis', label: 'Diagnosis, if it changed', minRows: 1 },
  { name: 'advice', label: 'Instructions for the ward', minRows: 2, hint: 'The nurses see these, and the medicines' },
]

export const SUMMARY_FIELDS = [
  { name: 'complaint', label: 'Why they were admitted', minRows: 2 },
  { name: 'findings', label: 'Treatment and course', minRows: 3 },
  { name: 'diagnosis', label: 'Diagnosis', minRows: 2, required: true },
  { name: 'advice', label: 'Advice to the patient', minRows: 2 },
]

/** The kinds of note, by what they are called and what is on them. */
export const NOTE_KINDS = {
  VISIT: { label: 'Visit', fields: CONSULTATION_FIELDS },
  ROUND: { label: 'Round', fields: ROUND_FIELDS },
  DISCHARGE: { label: 'Discharge summary', fields: SUMMARY_FIELDS },
}

/** Offered while typing; anything else can be written too. */
export const FREQUENCIES = ['Once a day', 'Twice a day', 'Three times a day', 'Four times a day', 'At bedtime', 'When needed']

/** Readings taken down wrong are put right with all of them again, and what was wrong. */
export const CORRECT_READINGS_FIELDS = [...VITALS_FIELDS, { name: 'reason', label: 'What was wrong', required: true, full: true, hint: 'The numbers that stood here stay to be seen' }]

/** What can be followed over time: `lines` are the readings drawn, by name where there are two. */
export const READING_TRENDS = {
  pressure: { label: 'Blood pressure', unit: 'mmHg', lines: { systolic: 'Upper', diastolic: 'Lower' } },
  pulse: { label: 'Pulse', unit: '/min', lines: { pulse: '' } },
  temperature: { label: 'Temperature', unit: '°F', lines: { temperature: '' } },
  oxygen: { label: 'Oxygen', unit: '%', lines: { oxygen: '' } },
  respiration: { label: 'Breathing', unit: 'breaths /min', lines: { respiration: '' } },
  pain: { label: 'Pain', unit: 'of 10', lines: { pain: '' } },
  weight: { label: 'Weight', unit: 'kg', lines: { weight: '' } },
}

/** "120/80 mmHg" and so on: `[label, text]` for each reading taken. */
export const describeVitals = (vitals) =>
  [
    vitals.systolic && ['Blood pressure', `${vitals.systolic}/${vitals.diastolic} mmHg`],
    vitals.pulse && ['Pulse', `${vitals.pulse} /min`],
    vitals.temperature && ['Temperature', `${vitals.temperature} °F`],
    vitals.oxygen && ['Oxygen', `${vitals.oxygen}%`],
    vitals.respiration && ['Breathing', `${vitals.respiration} breaths /min`],
    Number.isInteger(vitals.pain) && ['Pain', `Pain ${vitals.pain} of 10`],
    vitals.weight && ['Weight', `${vitals.weight} kg`],
    vitals.height && ['Height', `${vitals.height} cm`],
  ].filter(Boolean)

/** "1 tablet, Twice a day, 5 days, 10 in all" */
export const describeDose = (medicine) =>
  [medicine.dose, medicine.frequency, medicine.duration, medicine.quantity && `${medicine.quantity} in all`].filter(Boolean).join(', ')
