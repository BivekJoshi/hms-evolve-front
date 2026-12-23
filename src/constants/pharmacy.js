import { ROLE_LABELS } from './roles.js'

// Mirrors the backend's rules in services/hospital/{medicine,stock,pharmacy}.service.js.

export const MEDICINE_FORMS = {
  TABLET: 'Tablet',
  CAPSULE: 'Capsule',
  SYRUP: 'Syrup',
  INJECTION: 'Injection',
  CREAM: 'Cream',
  DROPS: 'Drops',
  INHALER: 'Inhaler',
  OTHER: 'Other',
}

export const SALE_RULES = {
  ANYONE: 'Anyone',
  PRESCRIPTION: 'With a prescription',
  CONTROLLED: 'Controlled: prescription and register',
}

/** Two medicines, or groups of them, that doctors are warned about together. */
export const PAIR_FIELDS = [
  { name: 'first', label: 'Medicine or group', required: true, hint: 'For example, Warfarin' },
  { name: 'second', label: 'With', required: true, hint: 'For example, NSAID' },
  { name: 'effect', label: 'What can happen', required: true, full: true, hint: 'The doctor reads this' },
]

export const HIGH_ALERT = { YES: { label: 'High alert', color: 'error' } }
export const TIME_CRITICAL = { YES: { label: 'Time-critical', color: 'warning' } }

export const PRESCRIPTION_STATUS = {
  WAITING: { label: 'Waiting', color: 'warning' },
  PART: { label: 'Part given', color: 'info' },
  DONE: { label: 'Done', color: 'success' },
}

export const STOCK_CHANGES = {
  RECEIVED: 'Delivery',
  GIVEN_OUT: 'Given out',
  RETURNED: 'Returned',
  CORRECTED: 'Count corrected',
  WRITTEN_OFF: 'Written off',
}

const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }))
const witnessOptions = (people) => people.map((person) => ({ value: String(person.id), label: `${person.name}, ${ROLE_LABELS[person.role].toLowerCase()}` }))

/** Choices are text in the form; toMedicinePayload() turns them into what the backend wants. */
export const MEDICINE_FIELDS = [
  { name: 'name', label: 'Name', required: true, hint: 'For example, Paracetamol' },
  { name: 'strength', label: 'Strength', hint: 'For example, 500 mg' },
  { name: 'form', label: 'Form', type: 'select', options: toOptions(MEDICINE_FORMS), required: true },
  { name: 'price', label: 'Price for one (NPR)', type: 'number', min: 0, step: 0.01, required: true, hint: 'One tablet, one bottle, one tube' },
  {
    name: 'pricePrinted',
    label: 'Is this price printed on the pack?',
    type: 'select',
    options: [
      { value: 'true', label: 'Yes: it is final, no tax is added' },
      { value: 'false', label: 'No: it is our price, our taxes are added' },
    ],
    required: true,
    full: true,
  },
  { name: 'saleRule', label: 'Who may buy it', type: 'select', options: toOptions(SALE_RULES), required: true },
  { name: 'lowStockAt', label: 'Warn when this many are left', type: 'number', min: 0, required: true },
  { name: 'contains', label: 'Contains', full: true, hint: 'What is in it and its group, separated by commas: Amoxicillin, Penicillin. Doctors are warned by it' },
  { name: 'isHighAlert', label: 'High-alert medicine', type: 'checkbox', full: true, hint: 'A second person checks every dose on the ward, with their own password' },
  { name: 'isTimeCritical', label: 'Time-critical medicine', type: 'checkbox', full: true, hint: 'On the ward a dose is late after half an hour, such as insulin or a medicine against fits' },
]

export const NEW_MEDICINE = { form: 'TABLET', saleRule: 'PRESCRIPTION', lowStockAt: 0 }

export const toMedicinePayload = (values) => ({ ...values, pricePrinted: values.pricePrinted === 'true' })

export const DELIVERY_FIELDS = [
  { name: 'batchNo', label: 'Batch number', required: true, hint: 'Printed on the pack' },
  { name: 'expiresOn', label: 'Expiry date', type: 'date', englishFirst: true, required: true, hint: 'If only a month is printed, use its last day' },
  { name: 'quantity', label: 'How many', type: 'number', min: 1, required: true, hint: 'Counted in tablets, bottles or tubes, like the price' },
  { name: 'unitCost', label: 'Cost for one (NPR)', type: 'number', min: 0, step: 0.01, hint: 'Optional' },
]

export const CORRECTION_FIELDS = [
  { name: 'counted', label: 'How many are really there', type: 'number', min: 0, required: true },
  { name: 'reason', label: 'Reason', required: true, hint: 'For example, Monthly count' },
]

export const WRITE_OFF_KINDS = {
  EXPIRED: 'Expired',
  DAMAGED: 'Broken or damaged',
  RECALLED: 'Called back',
  SENT_BACK: 'Back to the supplier',
  MISSING: 'Missing or stolen',
  OTHER: 'Something else',
}

export const WRITE_OFF_STATUS = {
  WAITING: { label: 'To approve', color: 'warning' },
  APPROVED: { label: 'Written off', color: 'success' },
  REFUSED: { label: 'Put back', color: 'default' },
}

/** Nobody approves it now: it waits on the list. */
export const LATER = '0'

/** A colleague beside the counter can approve it at once; chosen, they type their password. */
export const writeOffFields = (people) => [
  { name: 'kind', label: 'What happened', type: 'select', options: toOptions(WRITE_OFF_KINDS), required: true },
  { name: 'quantity', label: 'How many', type: 'number', min: 1, required: true },
  { name: 'reason', label: 'Reason', required: true, full: true, hint: 'For example, The fridge was off over night' },
  {
    name: 'witnessId',
    label: 'Who approves it',
    type: 'select',
    full: true,
    options: [{ value: LATER, label: 'A colleague later, from the list' }, ...witnessOptions(people)],
    required: true,
  },
  { name: 'witnessPassword', label: 'Their own password', type: 'password', required: true, full: true, hint: 'They type it', when: (values) => values.witnessId !== LATER },
]

/** What became of them. `kind` says whether they were destroyed or collected. */
export const disposalFields = (kind) => [
  { name: 'day', label: 'On', type: 'date', required: true },
  { name: 'certificateNo', label: kind === 'SENT_BACK' ? 'Return note number' : 'Certificate number', hint: 'If there is a paper' },
  { name: 'how', label: kind === 'SENT_BACK' ? 'Who took them' : 'How', required: true, full: true, hint: kind === 'SENT_BACK' ? 'For example, the supplier’s driver' : 'For example, Burned by the city’s waste service' },
]

/** What a pharmacist looks at again: things done in spite of a warning. */
export const REVIEW_KINDS = {
  PRESCRIBED: 'Prescribed in spite of a warning',
  GIVEN_OUT: 'Given out in spite of a warning',
  NOT_CHECKED: 'High-alert dose nobody checked',
  COUNTED: 'Controlled medicine: the count was different',
}

export const REVIEW_RESULTS = { FINE: 'It was right', TALKED: 'Talked it over', CHANGED: 'It was changed', REPORTED: 'Reported' }

export const REVIEW_FIELDS = [
  { name: 'result', label: 'What came of it', type: 'select', options: toOptions(REVIEW_RESULTS), required: true, full: true },
  { name: 'note', label: 'Note', full: true, multiline: true, hint: 'Who you spoke to, and what changes. Needed unless it was right' },
]

/** Asked whenever medicines come back, with the reason and, if they were paid for, how the money goes back. */
export const BACK_TO_STOCK_FIELD = {
  name: 'backToStock',
  label: 'Can the medicines be sold again?',
  type: 'select',
  options: [
    { value: 'true', label: 'Yes: unopened, put them back on the shelf' },
    { value: 'false', label: 'No: throw them away' },
  ],
  required: true,
  full: true,
}

/** "Paracetamol 500 mg" */
export const fullName = ({ name, strength }) => [name, strength].filter(Boolean).join(' ')

/** Someone else who watched a controlled medicine leave the shelf or come back. */
export const witnessFields = (people) => [
  { name: 'witnessId', label: 'Witness', type: 'select', options: witnessOptions(people), required: true },
  { name: 'witnessPassword', label: 'Their own password', type: 'password', required: true, hint: 'The witness types it' },
]

/** Chosen instead of a colleague when nobody else is on the ward. */
export const NOBODY = '0'

/** The same for the request, whose ids are numbers. */
export const toWitness = ({ witnessId, witnessPassword }) => (Number(witnessId) ? { witnessId: Number(witnessId), witnessPassword } : {})
