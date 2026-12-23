import { BLOOD_GROUPS } from './booking.js'
import { toWitness, witnessFields } from './pharmacy.js'
import { REASON_FIELDS } from './record.js'
import { VITALS_FIELDS } from './visit.js'

// Mirrors the backend's rules in services/hospital/{bloodUnit,bloodRequest,bloodDonor,bloodGroup,transfusion}.service.js.
// What fits whom is decided there only (utils/bloodMatch.js).

const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label: label.label ?? label }))
const groupOptions = BLOOD_GROUPS.map((group) => ({ value: group, label: group }))
const longText = (name, label, more) => ({ name, label, required: true, full: true, multiline: true, minRows: 2, ...more })

export const COMPONENTS = { WHOLE_BLOOD: 'Whole blood', RED_CELLS: 'Red cells', PLASMA: 'Plasma', PLATELETS: 'Platelets', CRYO: 'Cryoprecipitate' }
export const NEEDS_CROSSMATCH = ['WHOLE_BLOOD', 'RED_CELLS']

export const UNIT_STATE = {
  TESTING: { label: 'Being tested', color: 'info' },
  AVAILABLE: { label: 'Available', color: 'success' },
  RESERVED: { label: 'Kept for a patient', color: 'warning' },
  ISSUED: { label: 'Given out', color: 'warning' },
  USED: { label: 'Used', color: 'default' },
  RETURNED: { label: 'Brought back', color: 'info' },
  HELD: { label: 'Held back', color: 'error' },
  BLOCKED: { label: 'Blocked for good', color: 'error' },
  EXPIRED: { label: 'Expired', color: 'error' },
  DISCARDED: { label: 'Thrown away', color: 'default' },
}

export const UNIT_LISTS = {
  AVAILABLE: { label: 'Available', empty: 'No unit is available.' },
  TESTING: { label: 'Being tested', empty: 'No unit is waiting for its tests.' },
  KEPT: { label: 'Kept or given out', empty: 'No unit is kept for a patient.' },
  RETURNED: { label: 'Brought back', empty: 'Nothing was brought back.' },
  STOPPED: { label: 'Held back or blocked', empty: 'No unit is held back.' },
  EXPIRED: { label: 'Expired', empty: 'No expired unit is waiting to be thrown away.' },
  USED: { label: 'Used', empty: 'No unit has been given yet.' },
  DISCARDED: { label: 'Thrown away', empty: 'Nothing was thrown away.' },
}

export const REQUEST_LISTS = {
  OPEN: { label: 'Open', empty: 'Nobody is waiting for blood.' },
  DONE: { label: 'Given', empty: 'Nothing given yet.' },
  CANCELLED: { label: 'Cancelled', empty: 'Nothing was cancelled.' },
}
export const REQUEST_STATUS = { OPEN: { label: 'Open', color: 'info' }, DONE: { label: 'Given', color: 'success' }, CANCELLED: { label: 'Cancelled', color: 'default' } }
export const URGENCY = { ROUTINE: { label: 'Not urgent', color: 'default' }, URGENT: { label: 'Urgent', color: 'warning' }, EMERGENCY: { label: 'Emergency', color: 'error' } }

export const GROUP_STATE = {
  NONE: { label: 'Not measured', color: 'default' },
  ONCE: { label: 'One sample only', color: 'warning' },
  CONFIRMED: { label: 'Confirmed', color: 'success' },
  CONFLICT: { label: 'Samples disagree', color: 'error' },
}

export const MATCH_RESULTS = { COMPATIBLE: 'Crossmatch fits', INCOMPATIBLE: 'Crossmatch does not fit', NOT_NEEDED: 'No crossmatch needed', NOT_DONE: 'Without a crossmatch' }
export const DECISIONS = { RH_POSITIVE: 'Rh-positive blood is allowed', NO_CROSSMATCH: 'Without a crossmatch, as an emergency' }
export const FIT = { OK: { label: 'Fits', color: 'success' }, WARN: { label: 'Not the best group', color: 'warning' }, ASK_RH: { label: 'A doctor decides', color: 'error' }, NO: { label: 'Does not fit', color: 'error' } }

// Donors

export const DONOR_FIELDS = [
  { name: 'name', label: 'Name', required: true },
  { name: 'gender', label: 'Gender', type: 'select', required: true, options: toOptions({ MALE: 'Male', FEMALE: 'Female', OTHER: 'Other' }) },
  { name: 'phone', label: 'Phone', type: 'tel' },
  { name: 'dateOfBirth', label: 'Date of birth', type: 'date', bothCalendars: true },
  { name: 'address', label: 'Address', full: true },
  { name: 'patientNo', label: 'Patient number', hint: 'If they are a patient here too' },
  { name: 'note', label: 'Note', full: true },
]
export const BAR_FIELDS = [{ name: 'reason', label: 'Why', required: true, full: true }, { name: 'untilDay', label: 'Until', type: 'date', hint: 'Blank: until somebody ends it' }]
export const END_BAR_FIELDS = [longText('note', 'Why they may give again')]

/** The units made from one donation. Each further one is offered once the one before is filled in. */
const MOST_UNITS = 5
const partFields = (n) => {
  const when = n === 1 ? undefined : (values) => Boolean(values[`component${n - 1}`])
  const filled = n === 1 ? undefined : (values) => when(values) && Boolean(values[`component${n}`])
  return [
    { name: `component${n}`, label: `Unit ${n}`, type: 'select', required: n === 1, options: [...(n > 1 ? [{ value: '', label: 'No more' }] : []), ...toOptions(COMPONENTS)], when },
    { name: `volumeMl${n}`, label: 'Volume (ml)', type: 'number', required: true, when: filled },
    { name: `expiresOn${n}`, label: 'Expires on', type: 'date', hint: 'Blank: from the days set in the settings', when: filled },
    { name: `place${n}`, label: 'Where it is kept', when: filled },
  ]
}
export const DONATION_FIELDS = [
  { name: 'donatedOn', label: 'Day', type: 'date', required: true },
  { name: 'bloodGroup', label: 'Blood group', type: 'select', required: true, options: groupOptions, hint: 'The first measurement. It is measured again later' },
  longText('fitNote', 'What was asked and measured before', { hint: 'Why this person was fit to give' }),
  ...Array.from({ length: MOST_UNITS }, (_, i) => partFields(i + 1)).flat(),
]
export const toDonation = ({ donatedOn, bloodGroup, fitNote, ...values }) => {
  const units = []
  for (let n = 1; n <= MOST_UNITS && values[`component${n}`]; n += 1) {
    units.push({ component: values[`component${n}`], volumeMl: values[`volumeMl${n}`], expiresOn: values[`expiresOn${n}`], place: values[`place${n}`] })
  }
  return { donatedOn, bloodGroup, fitNote, units }
}

// Units

export const receiveFields = (sources) => [
  { name: 'source', label: 'Comes from', required: true, suggestions: sources, hint: 'The blood bank, written as the last time' },
  { name: 'sourceNo', label: 'Number on the bag', required: true },
  { name: 'component', label: 'Component', type: 'select', required: true, options: toOptions(COMPONENTS) },
  { name: 'bloodGroup', label: 'Blood group', type: 'select', required: true, options: groupOptions },
  { name: 'volumeMl', label: 'Volume (ml)', type: 'number', required: true },
  { name: 'collectedOn', label: 'Collected on', type: 'date', bothCalendars: true },
  { name: 'expiresOn', label: 'Expires on', type: 'date', englishFirst: true, hint: 'As it stands on the bag' },
  { name: 'expiresTime', label: 'At', type: 'time', hint: 'Blank: the end of that day' },
  { name: 'place', label: 'Where it is kept', full: true },
]
const WHOLE_DONATION = { name: 'wholeDonation', label: 'The same for the other units of this donation', type: 'checkbox', full: true }
const RESULT_OPTIONS = [{ value: '', label: 'No result yet' }, { value: 'CLEAR', label: 'Clear' }, { value: 'REACTIVE', label: 'Reactive' }]
export const resultFields = (tests, hasSisters) => [
  ...tests.map((test) => ({ name: `test${test.id}`, label: test.name, type: 'select', options: RESULT_OPTIONS })),
  { name: 'note', label: 'Note', full: true },
  ...(hasSisters ? [WHOLE_DONATION] : []),
]
export const toResults = (tests) => ({ note, wholeDonation, ...values }) => ({
  note,
  wholeDonation: Boolean(wholeDonation),
  results: tests.filter((test) => values[`test${test.id}`]).map((test) => ({ testId: test.id, isReactive: values[`test${test.id}`] === 'REACTIVE' })),
})
export const groupFields = (hasSisters) => [
  { name: 'bloodGroup', label: 'Blood group', type: 'select', required: true, options: groupOptions },
  { name: 'note', label: 'Note' },
  ...(hasSisters ? [WHOLE_DONATION] : []),
]
export const CLEAR_FIELDS = [
  longText('statement', 'Why it is safe', { hint: 'For example, Tested by the blood bank it came from, paper no. 12' }),
  { name: 'isSafe', label: 'I vouch for this unit', type: 'checkbox', required: true, full: true, hint: 'Your name stays with it' },
]
export const BACK_FIELDS = [
  longText('note', 'How it was kept meanwhile'),
  { name: 'isGood', label: 'It can be given to a patient', type: 'checkbox', required: true, full: true },
]
export const PLACE_FIELDS = [{ name: 'place', label: 'Where it is kept', required: true, full: true }]
export const WHY_FIELDS = REASON_FIELDS
export const LOOK_FIELDS = [
  longText('finding', 'What was found', { hint: 'The doctor is told' }),
  { name: 'sisters', label: 'Units with the same blood in them', type: 'select', required: true, full: true, options: toOptions({ FREE: 'May be used again', BLOCK: 'Are blocked for good' }) },
]

// A patient's group

export const SAMPLE_FIELDS = [
  { name: 'patientNo', label: 'Patient number', required: true },
  { name: 'label', label: 'Number on the tube', required: true },
  { name: 'takenAt', label: 'Taken at', type: 'datetime-local', required: true },
  { name: 'takenBy', label: 'Taken by', required: true },
  { name: 'bloodGroup', label: 'Blood group', type: 'select', required: true, options: groupOptions },
  { name: 'note', label: 'Note' },
]
export const CANCEL_SAMPLE_FIELDS = [{ name: 'reason', label: 'What was wrong', required: true, full: true, hint: 'It stays to be seen, and no longer counts' }]

// Asking, matching and giving out

export const ASK_FIELDS = [
  { name: 'component', label: 'What is needed', type: 'select', required: true, options: toOptions(COMPONENTS) },
  { name: 'units', label: 'Units', type: 'number', required: true },
  { name: 'urgency', label: 'How urgent', type: 'select', required: true, options: toOptions(URGENCY) },
  longText('reason', 'Why it is needed'),
]
export const matchFields = (component) => [
  {
    name: 'result', label: 'Crossmatch', type: 'select', required: true, full: true,
    options: toOptions({ COMPATIBLE: 'It fits', INCOMPATIBLE: 'It does not fit', ...(NEEDS_CROSSMATCH.includes(component) ? {} : { NOT_NEEDED: 'Not needed for this' }) }),
  },
  { name: 'note', label: 'Note', full: true },
]
export const ISSUE_FIELDS = [{ name: 'issuedTo', label: 'Who takes it', required: true, full: true, hint: 'The name of the person at the counter' }]
export const DECIDE_FIELDS = [
  { name: 'kind', label: 'What you decide', type: 'select', required: true, full: true, options: toOptions({ RH_POSITIVE: 'Rh-positive blood for this Rh-negative patient', NO_CROSSMATCH: 'Blood without a crossmatch, as an emergency' }) },
  longText('reason', 'Your reason'),
]
export const RELEASE_REASON = longText('reason', 'Why it can’t wait for a crossmatch')

// At the bedside

export const startFields = (people) => {
  const [witness, password] = witnessFields(people)
  return [
    { name: 'patientNo', label: 'Patient number on the wristband', required: true },
    { name: 'unitNo', label: 'Unit number on the bag', type: 'number', required: true },
    { ...witness, label: 'Checked with you by' },
    { ...password, hint: 'They type it themselves' },
  ]
}
export const toStart = ({ patientNo, unitNo, ...witness }) => ({ patientNo, unitNo: Number(unitNo), ...toWitness(witness) })
export const DURING_FIELDS = VITALS_FIELDS.filter(({ name }) => ['systolic', 'diastolic', 'pulse', 'temperature', 'oxygen', 'respiration'].includes(name))
export const END_FIELDS = [{ name: 'volumeMl', label: 'How much was given (ml)', type: 'number', min: 0, required: true }, { name: 'note', label: 'Note' }]
export const REACTION_FIELDS = [
  longText('signs', 'What you see', { hint: 'For example, Fever, shivering, back pain, rash' }),
  { name: 'done', label: 'What was done', full: true, multiline: true, minRows: 2 },
  { name: 'volumeMl', label: 'How much was given by then (ml)', type: 'number', min: 0 },
]

// The hospital's own rules

export const RULE_FIELDS = [
  { name: 'donorRestDays', label: 'Days between two donations', type: 'number', hint: 'Blank: not checked' },
  { name: 'matchHours', label: 'Hours a crossmatch holds', type: 'number', hint: 'Blank: it does not run out' },
]
export const componentFields = (services) => [
  { name: 'shelfLifeDays', label: 'Days it keeps', type: 'number', hint: 'Blank: the day is typed in for each unit' },
  { name: 'warnDays', label: 'Warn this many days before', type: 'number' },
  { name: 'serviceId', label: 'Charged as', type: 'select', full: true, options: [{ value: '', label: 'Nothing' }, ...services.map(({ id, name }) => ({ value: String(id), label: name }))], hint: 'From Prices and tax, for each unit given out. The front desk and the bill show this name' },
  ...BLOOD_GROUPS.map((group) => ({ name: group, label: `Smallest stock of ${group}`, type: 'number', min: 0 })),
]
export const toComponent = ({ shelfLifeDays, warnDays, serviceId, ...values }) => ({
  shelfLifeDays,
  warnDays,
  serviceId: serviceId ? Number(serviceId) : null,
  minimums: Object.fromEntries(BLOOD_GROUPS.map((group) => [group, values[group]])),
})
/**
 * What of a form somebody changed: a colleague may be changing the rest from their own page.
 * `row` is what it was opened with, and `shape` makes the request out of the form's values.
 */
export function onlyChanged(fields, row, values, shape = (all) => all) {
  const before = shape(Object.fromEntries(fields.map(({ name }) => [name, String(row[name] ?? '')])))
  return Object.fromEntries(Object.entries(shape(values)).filter(([field, value]) => JSON.stringify(value) !== JSON.stringify(before[field])))
}
