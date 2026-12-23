// Mirrors the backend's rules in services/hospital/{doctorShare,workDoctor,employment}.service.js.

/** Kinds of work a doctor can have a share of: `field` holds the percentage in their terms. */
export const SHARE_KINDS = {
  VISIT: { field: 'visit', label: 'Visits', one: 'Visit' },
  EMERGENCY: { field: 'emergency', label: 'Emergency visits', one: 'Emergency visit' },
  OPERATION: { field: 'operation', label: 'Operations', one: 'Operation', hint: 'As the surgeon' },
  ANAESTHETIC: { field: 'anaesthetic', label: 'Anaesthetics', one: 'Anaesthetic', hint: 'Of the same price, as the anaesthetist' },
  EXAMINATION: { field: 'examination', label: 'Examinations they report', one: 'Examination', hint: 'X-rays and scans' },
  SERVICE: { field: 'service', label: 'Services they carry out', one: 'Service', hint: 'Where they are named on the bill' },
}

/** Who can have a share, and of what. */
const SHARED_WORK = { DOCTOR: Object.keys(SHARE_KINDS), RADIOGRAPHER: ['EXAMINATION'] }
export const canHaveShare = (role) => Object.hasOwn(SHARED_WORK, role)

export const shareTermsFields = (role) => [
  ...SHARED_WORK[role].map((kind) => {
    const { field, label, hint } = SHARE_KINDS[kind]
    return { name: field, label: `${label} (%)`, type: 'number', min: 0, step: 0.01, hint }
  }),
  { name: 'effectiveFrom', label: 'For bills paid from', type: 'date', required: true, full: true, hint: 'Bills paid before this day keep what was agreed then' },
]

/** "Visits 40%, Operations 25.5%", or "No share" */
export const sayTerms = (terms) => {
  const given = Object.values(SHARE_KINDS).filter(({ field }) => terms[field] > 0)
  return given.length ? given.map(({ field, label }) => `${label} ${terms[field]}%`).join(', ') : 'No share'
}

/** Who carried a service out, to name or to correct. `doctors` are those who can be chosen. */
export const workDoctorFields = (doctors, isNamed) => [
  { name: 'doctorId', label: 'Carried out by', type: 'choice', full: true, options: doctors.map(({ id, name }) => ({ value: String(id), label: name })), hint: isNamed ? 'Leave empty if it was no doctor' : undefined, required: !isNamed },
  ...(isNamed ? [{ name: 'reason', label: 'Why it is corrected', required: true, full: true }] : []),
]
export const toWorkDoctor = ({ doctorId, reason }) => ({ doctorId: Number(doctorId) || null, reason })
