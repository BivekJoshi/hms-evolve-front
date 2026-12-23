// Mirrors the backend's rules in services/hospital/surgery.service.js.

export const SURGERY_STATUS = {
  PLANNED: { label: 'Planned', color: 'info' },
  IN_THEATRE: { label: 'In theatre', color: 'warning' },
  RECOVERY: { label: 'In recovery', color: 'warning' },
  DONE: { label: 'Done', color: 'success' },
  CANCELLED: { label: 'Cancelled', color: 'default' },
}

/** The three parts of the safety checklist, in order: when each is read out, and the button that records it. */
export const CHECK_STEPS = [
  { step: 'SIGN_IN', title: 'Sign in', when: 'Before the anaesthetic', submitLabel: 'Sign in' },
  { step: 'TIME_OUT', title: 'Time out', when: 'Before the first cut', submitLabel: 'Begin the operation' },
  { step: 'SIGN_OUT', title: 'Sign out', when: 'Before the patient leaves the room', submitLabel: 'Sign out' },
]

export const ANAESTHETICS = { GENERAL: 'General', SPINAL: 'Spinal', EPIDURAL: 'Epidural', REGIONAL: 'Nerve block', LOCAL: 'Local', SEDATION: 'Sedation' }

/** How easily the airway was kept open. A difficult one warns whoever gives the next anaesthetic. */
const AIRWAYS = { EASY: 'Easy', DIFFICULT: 'Difficult' }
const WORDS = { type: ANAESTHETICS, airwayIs: AIRWAYS }

const toOptions = (items) => items.map(({ id, name }) => ({ value: String(id), label: name }))
const NONE = { value: '', label: 'None' }

export const planFields = ({ rooms, doctors, services }) => [
  { name: 'operation', label: 'Operation', required: true, full: true, hint: 'For example, Appendix removal' },
  { name: 'site', label: 'Side or part', hint: 'For example, Right knee' },
  { name: 'isEmergency', label: 'Urgency', type: 'select', required: true, options: [{ value: 'false', label: 'Planned' }, { value: 'true', label: 'Emergency' }] },
  { name: 'startsAt', label: 'Starts', type: 'datetime-local', required: true },
  { name: 'minutes', label: 'Takes about (minutes)', type: 'number', min: 10, step: 5, required: true, hint: 'Keep time for cleaning the room' },
  { name: 'roomId', label: 'Room', type: 'select', required: true, options: toOptions(rooms) },
  { name: 'serviceId', label: 'Charge', type: 'select', options: [NONE, ...toOptions(services)], hint: 'Goes on the bill when the operation begins' },
  { name: 'surgeonId', label: 'Surgeon', type: 'select', required: true, options: toOptions(doctors) },
  { name: 'anaesthetistId', label: 'Anaesthetist', type: 'select', options: [NONE, ...toOptions(doctors)] },
  { name: 'note', label: 'Note for the theatre', full: true, hint: 'For example, Two units of blood ready' },
]

/** Selects hold text, the server wants numbers. */
export const planPayload = ({ isEmergency, minutes, roomId, surgeonId, anaesthetistId, serviceId, ...values }) => ({
  ...values,
  minutes: Number(minutes),
  roomId: Number(roomId),
  surgeonId: Number(surgeonId),
  anaesthetistId: Number(anaesthetistId) || null,
  serviceId: Number(serviceId) || null,
  isEmergency: isEmergency === 'true',
})

export const CANCEL_SURGERY_FIELDS = [{ name: 'reason', label: 'Reason', required: true, full: true, hint: 'For example, Fever since the morning' }]
export const ROOM_FIELDS = [{ name: 'name', label: 'Name', required: true, full: true, hint: 'For example, Theatre 1' }]

const text = (name, label, more) => ({ name, label, full: true, multiline: true, minRows: 2, ...more })
const CORRECTION = { name: 'reason', label: 'Why it is corrected', required: true, full: true, hint: 'The earlier note is kept' }

/** The doctors' notes: the form, and the labels they are read by. */
export const SURGERY_NOTES = {
  OPERATION: {
    title: 'Operation note',
    fields: [
      text('procedure', 'What was done', { required: true, minRows: 4 }),
      text('findings', 'What was found'),
      text('complications', 'Complications'),
      { name: 'bloodLossMl', label: 'Blood lost (ml)', type: 'number', min: 0 },
      // Written line by line on the operation's page since then; here only for notes that have them.
      { name: 'assistants', label: 'Assistants', isOld: true },
      text('implants', 'Implants', { isOld: true }),
      text('specimens', 'Specimens', { isOld: true }),
      text('instructions', 'Instructions for the ward', { hint: 'The nurses see this' }),
    ],
  },
  ANAESTHESIA: {
    title: 'Anaesthetic record',
    fields: [
      { name: 'type', label: 'Anaesthetic', type: 'select', required: true, options: Object.entries(ANAESTHETICS).map(([value, label]) => ({ value, label })) },
      { name: 'asaClass', label: 'ASA class', type: 'select', options: [{ value: '', label: 'Not set' }, ...[1, 2, 3, 4, 5].map((value) => ({ value: String(value), label: String(value) }))] },
      { name: 'airwayIs', label: 'Airway', type: 'select', options: [{ value: '', label: 'Not needed' }, ...Object.entries(AIRWAYS).map(([value, label]) => ({ value, label }))] },
      { name: 'airway', label: 'How it was kept open', hint: 'Mask, tube and size, how many attempts', when: (values) => values.airwayIs === 'EASY' },
      { name: 'airway', label: 'What was difficult, and what worked', required: true, full: true, hint: 'Becomes a warning on the patient’s record', when: (values) => values.airwayIs === 'DIFFICULT' },
      text('medicines', 'Medicines and fluids given', { minRows: 3 }),
      text('events', 'What happened', { hint: 'For example, Low blood pressure at 10:15, better after fluids' }),
      text('instructions', 'Instructions for the ward', { hint: 'The nurses see this' }),
    ],
  },
}

/** `latest` is the note being corrected, if there is one. */
export const noteFields = (kind, latest) => [...SURGERY_NOTES[kind].fields.filter((field) => !field.isOld || latest?.details[field.name]), ...(latest ? [CORRECTION] : [])]

/** A note as `[label, text]` pairs, without what was left empty. */
export const describeNote = ({ kind, details }) =>
  SURGERY_NOTES[kind].fields
    .filter(({ name, when }) => details[name] !== undefined && details[name] !== null && details[name] !== '' && (!when || when(details)))
    .map(({ name, label }) => [label, WORDS[name]?.[details[name]] ?? String(details[name])])

// -----------------------------------------------------------------------------
// What is written down in the room (backend: surgeryRecord.service.js)
// -----------------------------------------------------------------------------

const choose = (words) => Object.entries(words).map(([value, label]) => ({ value, label }))

export const THEATRE_ROLES = {
  ASSISTANT: 'Assistant',
  SCRUB_NURSE: 'Scrub nurse',
  RUNNING_NURSE: 'Circulating nurse',
  ANAESTHETIC_HELPER: 'Anaesthetic assistant',
  PERFUSIONIST: 'Perfusionist',
  OTHER: 'Also there',
}

const FROM_OUTSIDE = 'OUTSIDE'
/** `people` are the colleagues who aren't in the plan or on the team yet. */
export const memberFields = (people) => [
  { name: 'role', label: 'What they do', type: 'select', required: true, options: choose(THEATRE_ROLES) },
  { name: 'userId', label: 'Who', type: 'select', required: true, options: [...toOptions(people), { value: FROM_OUTSIDE, label: 'Someone from outside' }] },
  { name: 'name', label: 'Name', required: true, full: true, when: (values) => values.userId === FROM_OUTSIDE },
]
export const memberPayload = ({ role, userId, name }) => (userId === FROM_OUTSIDE ? { role, name } : { role, userId: Number(userId) })

export const COUNT_PHASES = { FIRST: 'First count', CLOSING: 'Closing count', FINAL: 'Final count' }
export const COUNT_KINDS = { SWAB: 'Swabs', NEEDLE: 'Needles', BLADE: 'Blades', INSTRUMENT: 'Instruments', OTHER: 'Other things' }

/** The first count says what is there. Each later one asks what there should be by now, and what is found. */
export const countFields = (isFirst, colleagues) => {
  const amount = (name, label, more) => ({ name, label, type: 'number', min: 0, ...more })
  return [
    ...(isFirst ? [] : [{ name: 'phase', label: 'Which count', type: 'select', required: true, full: true, options: [{ value: 'FINAL', label: 'Final, when the skin is closed' }, { value: 'CLOSING', label: 'Before a cavity is closed' }] }]),
    ...Object.entries(COUNT_KINDS).flatMap(([kind, label]) =>
      isFirst ? [amount(`${kind}-counted`, label)] : [amount(`${kind}-expected`, `${label}: there should be`), amount(`${kind}-counted`, `${label}: counted`)],
    ),
    { name: 'countedWithId', label: 'Counted with', type: 'select', required: true, full: !isFirst, options: toOptions(colleagues) },
    { name: 'note', label: 'Note', full: true, hint: isFirst ? undefined : 'If a number differs, what is being done about it' },
  ]
}

/** What should be there now: as much as at the last count. */
export const expectedNow = (last) => Object.fromEntries((last?.items ?? []).map(({ kind, expected }) => [`${kind}-expected`, expected]))

/** Kinds left blank on both sides were not used. One with only half its numbers is sent as it is, and the server asks for the other half. */
export const countPayload = ({ phase = 'FIRST', countedWithId, note, ...amounts }) => ({
  phase,
  note,
  countedWithId: Number(countedWithId),
  items: Object.keys(COUNT_KINDS)
    .map((kind) => ({ kind, expected: amounts[`${kind}-expected`] ?? '', counted: amounts[`${kind}-counted`] ?? '' }))
    .filter(({ expected, counted }) => expected !== '' || counted !== '')
    .map(({ kind, expected, counted }) => ({ kind, expected: expected === '' ? null : Number(expected), counted: counted === '' ? null : Number(counted) })),
})

export const IMPLANT_FIELDS = [
  { name: 'name', label: 'What it is', required: true, full: true, hint: 'For example, Hip stem, size 3' },
  { name: 'batchNo', label: 'Batch number', hint: 'LOT on the label' },
  { name: 'serialNo', label: 'Serial number', hint: 'SN on the label' },
  { name: 'maker', label: 'Maker' },
  { name: 'productCode', label: 'Product code', hint: 'REF on the label' },
  { name: 'expiresOn', label: 'Expires', type: 'date', englishFirst: true },
  { name: 'place', label: 'Where it is', hint: 'For example, Left hip' },
]
/** `Batch LOT-7781, Serial no. 12` or null when neither was written down. */
export const implantNumbers = ({ batchNo, serialNo }) => [batchNo && `Batch ${batchNo}`, serialNo && `Serial no. ${serialNo}`].filter(Boolean).join(', ') || null

export const SAMPLE_FIELDS = [
  { name: 'name', label: 'What was taken out', required: true, full: true, hint: 'For example, Appendix' },
  { name: 'note', label: 'How it is kept', full: true, suggestions: ['In formalin', 'Fresh', 'In a sterile pot', 'On ice'] },
]
export const sendSampleFields = (samples, tests) => [
  ...samples.map(({ id, name }) => ({ name: `sample-${id}`, label: name, type: 'checkbox', full: true })),
  { name: 'testId', label: 'Test', type: 'select', required: true, full: true, options: toOptions(tests) },
  { name: 'isUrgent', label: 'Urgent, such as a frozen section', type: 'checkbox', full: true },
]

export const CROSS_OUT_FIELDS = [{ name: 'reason', label: 'Why', required: true, full: true, hint: 'The line stays to be seen, crossed out' }]

/** The recovery score (Aldrete): what 2, 1 and 0 points mean for each part. */
const SCORE_PARTS = {
  movement: ['Movement', ['Moves arms and legs', 'Moves two of them', 'Moves none']],
  breathing: ['Breathing', ['Breathes deeply and coughs', 'Short of breath, or shallow', 'Not breathing alone']],
  circulation: ['Circulation', ['Blood pressure near that before', '20 to 50% off', 'More than 50% off']],
  awake: ['How awake', ['Fully awake', 'Wakes when called', 'Does not respond']],
  oxygen: ['Oxygen', ['Above 92% without oxygen', 'Needs oxygen to stay above 90%', 'Below 90% with oxygen']],
}
/** From this score a patient may go back to the ward. */
export const READY_SCORE = 9

export const readingFields = (isRecovery) => {
  const amount = (name, label, more) => ({ name, label, type: 'number', ...more })
  return [
    { name: 'takenAt', label: 'When', type: 'datetime-local', required: true, full: true },
    amount('systolic', 'Upper blood pressure'),
    amount('diastolic', 'Lower blood pressure'),
    amount('pulse', 'Pulse'),
    amount('oxygen', 'Oxygen (%)'),
    amount('respiration', 'Breaths a minute'),
    amount('temperature', 'Temperature (°F)', { step: 0.1 }),
    ...(isRecovery
      ? [
          amount('pain', 'Pain, 0 to 10', { min: 0 }),
          ...Object.entries(SCORE_PARTS).map(([part, [label, words]]) => ({
            name: `score-${part}`,
            label: `Score: ${label.toLowerCase()}`,
            type: 'select',
            options: [{ value: '', label: 'Not scored' }, ...words.map((word, i) => ({ value: String(2 - i), label: `${2 - i}: ${word}` }))],
          })),
        ]
      : [amount('carbonDioxide', 'Carbon dioxide (mmHg)', { min: 0 })]),
    { name: 'note', label: 'Note', full: true },
  ]
}

/** The five parts of the score go together: one left out comes back as a question from the server. */
export const readingPayload = (values) => {
  const parts = Object.keys(SCORE_PARTS).map((part) => [part, values[`score-${part}`] ?? ''])
  const readings = Object.fromEntries(Object.entries(values).filter(([name]) => !name.startsWith('score-')))
  return { ...readings, ...(parts.some(([, points]) => points !== '') && { score: Object.fromEntries(parts.filter(([, points]) => points !== '').map(([part, points]) => [part, Number(points)])) }) }
}

export const LEAVE_RECOVERY_FIELDS = [{ name: 'note', label: 'Why they leave recovery now', required: true, full: true, hint: 'For example, Goes to intensive care' }]
