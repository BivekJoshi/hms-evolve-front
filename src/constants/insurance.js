// Mirrors the backend's rules in services/hospital/{insurer,patientInsurance}.service.js.

export const INSURER_KINDS = { GOVERNMENT: 'Government (Health Insurance Board)', SOCIAL_SECURITY: 'Social Security Fund', PRIVATE: 'Private company' }

/** Who asks the insurer for the money. */
export const CLAIMED_BY = {
  HOSPITAL: 'The hospital: the patient pays only their share',
  PATIENT: 'The patient: they pay everything and claim it back',
  EITHER: 'It depends: staff choose each time',
}

/** The same in a few words, for a table. */
export const CLAIMED_BY_SHORT = { HOSPITAL: 'Hospital', PATIENT: 'Patient', EITHER: 'Depends' }

/** Whether a patient's insurance can be used today. */
export const INSURANCE_STATE = {
  VALID: { label: 'Valid', color: 'success' },
  EXPIRED: { label: 'Ended', color: 'error' },
  NOT_STARTED: { label: 'Not started yet', color: 'warning' },
  INSURER_OFF: { label: 'Insurer turned off', color: 'default' },
}

const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }))

export const INSURER_FIELDS = [
  { name: 'name', label: 'Insurer', required: true, full: true },
  { name: 'kind', label: 'Kind', type: 'select', options: toOptions(INSURER_KINDS), required: true, full: true },
  { name: 'claimedBy', label: 'Who claims the money', type: 'select', options: toOptions(CLAIMED_BY), required: true, full: true },
  { name: 'patientPercent', label: "Patient's share (%)", type: 'number', min: 0, step: 0.01, hint: 'Not needed when the patient claims' },
  { name: 'discountPercent', label: 'Discount on bills (%)', type: 'number', min: 0, step: 0.01, hint: 'The front desk can give it to patients with this insurance. Leave empty for none' },
  { name: 'phone', label: 'Phone', full: true, hint: 'Optional' },
  { name: 'note', label: 'What the front desk must check', full: true, multiline: true, minRows: 2, hint: 'Optional. For example, the referral slip' },
]

/** On the card. The insurer is chosen once, when it is added. */
export const CARD_FIELDS = [
  { name: 'memberNo', label: 'Member number', required: true, full: true, hint: 'As it is on the card' },
  { name: 'validFrom', label: 'First day', type: 'date', hint: 'Optional' },
  { name: 'validUntil', label: 'Last day', type: 'date', hint: 'Optional' },
  { name: 'ownPercent', label: "This patient's share (%)", type: 'number', min: 0, step: 0.01, full: true, hint: "Only if it differs from the insurer's usual share, for example 0 for someone who pays nothing" },
]

export const insurerField = (insurers) => ({
  name: 'insurerId',
  label: 'Insurer',
  type: 'select',
  options: insurers.map((insurer) => ({ value: String(insurer.id), label: insurer.name })),
  required: true,
  full: true,
})
