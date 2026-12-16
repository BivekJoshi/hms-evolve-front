import { NOBODY, witnessFields } from './pharmacy.js'

// Mirrors the backend's rules in services/hospital/ward{Chart,Board}.service.js.

const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }))

export const OUTCOMES = {
  GIVEN: { label: 'Given', color: 'success' },
  HELD: { label: 'Held back', color: 'warning' },
  REFUSED: { label: 'Refused', color: 'error' },
}

/** When a dose on the ward's round is due. */
export const DUE_STATES = {
  LATE: { label: 'Late', color: 'error' },
  NOW: { label: 'Due now', color: 'warning' },
  SOON: { label: 'Soon', color: 'default' },
}

/** Handing a ward over. `late` says how much is late on it (helper/wardRound.js); then the reason is asked for. */
export const handoverFields = (isLate) => [
  { name: 'note', label: 'For the whole ward', full: true, multiline: true, minRows: 3, hint: 'Optional. What is about one patient goes into their nursing notes' },
  ...(isLate ? [{ name: 'lateReason', label: 'Why something is late', required: true, full: true, hint: 'For example, Waiting for the pharmacy' }] : []),
]

export const FLUIDS_IN = { ORAL: 'Drink', DRIP: 'Drip', BLOOD: 'Blood', TUBE: 'Feeding tube', OTHER_IN: 'Other, in' }
export const FLUIDS_OUT = { URINE: 'Urine', VOMIT: 'Vomit', DRAIN: 'Drain', STOOL: 'Stool', OTHER_OUT: 'Other, out' }
export const FLUID_KINDS = { ...FLUIDS_IN, ...FLUIDS_OUT }

export const NURSING_NOTES = { NOTE: 'Note', HANDOVER: 'For the next shift', WOUND: 'Wound' }

const when = (name) => ({ name, label: 'When', type: 'datetime-local', required: true })

export const DOSE_FIELDS = [
  { name: 'outcome', label: 'What happened', type: 'select', required: true, options: Object.entries(OUTCOMES).map(([value, { label }]) => ({ value, label })) },
  when('givenAt'),
  { name: 'dose', label: 'Dose', hint: 'As it was given' },
  { name: 'note', label: 'Note', hint: 'Needed if it was not given: why' },
]

/** For a high-alert medicine: who checked the medicine, the dose and the patient before it was given. */
export function checkedDoseFields(people) {
  const [witness, password] = witnessFields(people)
  const isGiven = (values) => values.outcome === 'GIVEN'
  return [
    ...DOSE_FIELDS.filter((field) => field.name !== 'note'),
    { ...witness, label: 'Checked by', options: [...witness.options, { value: NOBODY, label: 'Nobody else was here' }], when: isGiven },
    { ...password, hint: 'They type it themselves', when: (values) => isGiven(values) && Boolean(values.witnessId) && values.witnessId !== NOBODY },
    { name: 'note', label: 'Note', full: true, hint: 'Needed if it was not given, or nobody checked it: why' },
  ]
}

export const STOP_FIELDS = [{ name: 'reason', label: 'Reason', full: true, hint: 'Optional. The nurses see it' }]

export const fluidFields = (kinds) => [
  { name: 'kind', label: 'What', type: 'select', required: true, options: toOptions(kinds) },
  { name: 'amountMl', label: 'Amount (ml)', type: 'number', required: true },
  { ...when('measuredAt'), full: true },
]

export const MISTAKE_FIELDS = [{ name: 'reason', label: 'What was wrong', required: true, full: true, hint: 'The entry stays on the chart, crossed out' }]

export const nursingNoteFields = [
  { name: 'kind', label: 'Kind', type: 'select', required: true, full: true, options: toOptions(NURSING_NOTES), hint: 'What is for the next shift also shows on the ward board' },
  { name: 'text', label: 'Note', required: true, full: true, multiline: true, minRows: 4 },
]

export const PLAN_FIELDS = [
  { name: 'problem', label: 'Problem', required: true, full: true, hint: 'For example, Cannot turn over alone' },
  { name: 'goal', label: 'What we want to reach', full: true },
  { name: 'actions', label: 'What to do', required: true, full: true, multiline: true, minRows: 3, hint: 'For example, Turn every 2 hours, check the skin' },
  { name: 'reviewOn', label: 'Look again on', type: 'date', hint: 'Optional' },
]

export const PLAN_STATES = {
  RUNNING: { label: 'Running', color: 'success' },
  DUE: { label: 'Look at it again', color: 'warning' },
  HELD: { label: 'On hold', color: 'default' },
  ENDED: { label: 'Ended', color: 'default' },
}

/** `today` is the hospital's day. */
export function planStateOf({ endedAt, heldSince, reviewOn }, today) {
  if (endedAt) return 'ENDED'
  if (heldSince) return 'HELD'
  return reviewOn && reviewOn <= today ? 'DUE' : 'RUNNING'
}

export const PLAN_ENTRIES = { REVIEW: 'Looked at', HOLD: 'Put on hold', RESUME: 'Goes on' }
export const PLAN_PROGRESS = { BETTER: 'better', SAME: 'no change', WORSE: 'worse' }

export const REVIEW_PLAN_FIELDS = [
  { name: 'progress', label: 'How it goes', type: 'select', options: toOptions({ BETTER: 'Better', SAME: 'No change', WORSE: 'Worse' }) },
  { name: 'nextReviewOn', label: 'Look again on', type: 'date', hint: 'Optional' },
  { name: 'text', label: 'What you found', required: true, full: true, multiline: true, minRows: 3 },
]
export const HOLD_PLAN_FIELDS = [{ name: 'text', label: 'Why it is not followed for now', required: true, full: true }]
export const RESUME_PLAN_FIELDS = [{ name: 'text', label: 'Note', full: true, hint: 'Optional' }]

export const END_PLAN_FIELDS = [{ name: 'outcome', label: 'How it turned out', required: true, full: true }]

const NO_SCHEDULE = '0'

export const READINGS_FIELDS = [
  {
    name: 'hours',
    label: 'Readings are due',
    type: 'select',
    full: true,
    options: [{ value: NO_SCHEDULE, label: 'No schedule' }, ...[1, 2, 4, 6, 8, 12, 24].map((hours) => ({ value: String(hours), label: hours === 1 ? 'Every hour' : `Every ${hours} hours` }))],
  },
]

export const toReadings = ({ hours }) => ({ hours: hours === NO_SCHEDULE ? null : Number(hours) })
