// Mirrors services/hospital/{maternity,maternityView}.service.js in the backend.

const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }))

/** The lists of the page, and what each says when it is empty. */
export const PREGNANCY_LISTS = {
  FOLLOWED: { label: 'Followed', empty: 'No pregnancy is being followed. Open a patient to start.' },
  DUE_SOON: { label: 'Due soon', empty: 'No baby is due within a month.' },
  OVERDUE: { label: 'Check-up missed', empty: 'Nobody has missed a check-up.' },
  ENDED: { label: 'Ended', empty: 'No pregnancy has ended yet.' },
}

export const PREGNANCY_ENDS = {
  BIRTH: { label: 'Birth', color: 'success' },
  MISCARRIAGE: { label: 'Miscarriage', color: 'default' },
  ENDED: { label: 'Ended', color: 'default' },
  MOVED: { label: 'Followed elsewhere', color: 'default' },
  MISTAKE: { label: 'Written by mistake', color: 'default' },
}

export const DUE_BY = { SCAN: 'by the scan', PERIOD: 'by the last period' }

/** "23 weeks 4 days" */
export function sayWeek(week) {
  if (!week) return null
  const count = (number, unit) => `${number} ${unit}${number === 1 ? '' : 's'}`
  return week.days ? `${count(week.weeks, 'week')} ${count(week.days, 'day')}` : count(week.weeks, 'week')
}

const MOST_BABIES = 6
const number = (name, label, more) => ({ name, label, type: 'number', min: 0, ...more })

export const FACTS_FIELDS = [
  { name: 'lastPeriodOn', label: 'First day of the last period', type: 'date', when: (values) => !values.datesUnknown },
  { name: 'scanDueOn', label: 'Due by a scan', type: 'date', hint: 'Counts more than the last period', when: (values) => !values.datesUnknown },
  { name: 'scanOn', label: 'Day of that scan', type: 'date', when: (values) => !values.datesUnknown && Boolean(values.scanDueOn) },
  { name: 'datesUnknown', label: 'Nobody knows the dates', type: 'checkbox', full: true },
  number('babies', 'Babies expected', { min: 1 }),
  number('pregnanciesBefore', 'Pregnancies before this one'),
  number('birthsBefore', 'Births before'),
  number('livingChildren', 'Living children'),
  { name: 'history', label: 'Earlier pregnancies and births', full: true, multiline: true, minRows: 2, hint: 'How they went: caesarean, early birth, loss' },
  { name: 'risks', label: 'Risks', full: true, multiline: true, minRows: 2, hint: 'What everyone should watch for' },
]
export const CORRECT_FACTS_FIELDS = [...FACTS_FIELDS, { name: 'reason', label: 'Why you change it', required: true, full: true, hint: 'What stands here now stays to be seen' }]

/** Dates that are said to be unknown are not sent, whatever is still in their fields. */
export const factsPayload = (values) => (values.datesUnknown ? { ...values, lastPeriodOn: null, scanDueOn: null, scanOn: null } : { ...values, scanOn: values.scanDueOn ? values.scanOn : null })

export const BABY_POSITIONS = { HEAD_DOWN: 'Head down', BREECH: 'Bottom down (breech)', ACROSS: 'Lies across', CHANGING: 'Still changing' }

const heartbeats = (babies) => [
  number('heartbeat', babies > 1 ? 'First baby’s heartbeat' : 'Baby’s heartbeat', { hint: 'Beats a minute' }),
  ...(babies > 1 ? [number('heartbeat2', 'Second baby’s heartbeat', { hint: 'Beats a minute' })] : []),
]

export const checkFields = (babies) => [
  number('weight', 'Weight (kg)', { step: 0.1 }),
  number('pulse', 'Pulse'),
  number('systolic', 'Upper blood pressure'),
  number('diastolic', 'Lower blood pressure'),
  number('fundalHeight', 'Height of the womb (cm)', { step: 0.5 }),
  { name: 'position', label: 'How the baby lies', type: 'select', options: toOptions(BABY_POSITIONS) },
  ...heartbeats(babies),
  { name: 'nextOn', label: 'Next check-up', type: 'date' },
  { name: 'note', label: 'Note', full: true, multiline: true, minRows: 2 },
]

export const WATERS = { NOT_BROKEN: 'Not broken', CLEAR: 'Clear', GREEN: 'Green or brown', BLOODY: 'Bloody', NONE_SEEN: 'Broken, none seen' }

export const labourFields = (babies) => [
  { name: 'takenAt', label: 'When', type: 'datetime-local', required: true, full: true },
  number('dilatation', 'Open (cm)', { hint: '0 to 10' }),
  { name: 'waters', label: 'Waters', type: 'select', options: toOptions(WATERS) },
  number('contractions', 'Contractions in 10 minutes'),
  number('contractionSeconds', 'Each lasts (seconds)'),
  ...heartbeats(babies),
  number('pulse', 'Mother’s pulse'),
  number('systolic', 'Upper blood pressure'),
  number('diastolic', 'Lower blood pressure'),
  { name: 'note', label: 'Note', full: true, multiline: true, minRows: 2 },
]

/** What can be drawn over the hours of a labour. No line is drawn that the hospital did not enter. */
export const LABOUR_TRENDS = {
  dilatation: { label: 'Open', unit: 'cm', lines: { dilatation: '' } },
  contractions: { label: 'Contractions', unit: 'in 10 min', lines: { contractions: '' } },
  heartbeat: { label: 'Baby’s heartbeat', unit: '/min', lines: { heartbeat: '' }, twins: { heartbeat: 'First', heartbeat2: 'Second' } },
  pulse: { label: 'Mother’s pulse', unit: '/min', lines: { pulse: '' } },
  pressure: { label: 'Mother’s pressure', unit: 'mmHg', lines: { systolic: 'Upper', diastolic: 'Lower' } },
}

export const BIRTH_WAYS = {
  NORMAL: 'Normal birth',
  VACUUM: 'With a vacuum cup',
  FORCEPS: 'With forceps',
  BREECH: 'Bottom first (breech)',
  CAESAREAN_PLANNED: 'Planned caesarean',
  CAESAREAN_URGENT: 'Urgent caesarean',
  OTHER: 'Another way',
}

export const BABY_SEXES = { FEMALE: 'Girl', MALE: 'Boy', OTHER: 'Not clear yet' }
const LIFE = { ALIVE: 'Born alive', STILLBORN: 'Stillborn' }
const BABY_PARTS = ['sex', 'weight', 'length', 'headSize', 'apgar1', 'apgar5', 'apgar10', 'condition']

function babyFields(no) {
  const isThere = (values) => Number(values.count) >= no
  const isAlive = (values) => isThere(values) && values[`b${no}life`] !== 'STILLBORN'
  const of = (part, label, more) => ({ name: `b${no}${part}`, label: `Baby ${no}: ${label}`, when: isThere, ...more })
  const amount = (part, label, more) => of(part, label, { type: 'number', min: 0, ...more })
  return [
    ...(no > 1 ? [of('bornAt', 'born at', { type: 'datetime-local', full: true, hint: 'Blank means the same time as the first' })] : []),
    of('sex', 'sex', { type: 'select', options: toOptions(BABY_SEXES), required: true }),
    of('life', 'alive', { type: 'select', options: toOptions(LIFE), required: true }),
    amount('weight', 'weight (g)', { hint: 'For example, 3100' }),
    amount('length', 'length (cm)', { step: 0.1 }),
    amount('headSize', 'head (cm)', { step: 0.1 }),
    amount('apgar1', 'Apgar at 1 minute', { when: isAlive }),
    amount('apgar5', 'Apgar at 5 minutes', { when: isAlive }),
    amount('apgar10', 'Apgar at 10 minutes', { when: isAlive }),
    of('condition', 'how the baby is', { full: true }),
  ]
}

const BIRTH_FIELDS = [
  { name: 'bornAt', label: 'Time of birth', type: 'datetime-local', required: true, hint: 'Of the first baby' },
  { name: 'way', label: 'How', type: 'select', options: toOptions(BIRTH_WAYS), required: true },
  { name: 'deliveredBy', label: 'Who delivered', required: true },
  number('bloodLossMl', 'Blood lost (ml)'),
  { name: 'complications', label: 'Complications', full: true, multiline: true, minRows: 2 },
  { name: 'count', label: 'How many babies', type: 'select', options: Array.from({ length: MOST_BABIES }, (_, i) => ({ value: String(i + 1), label: String(i + 1) })), required: true, full: true },
  ...Array.from({ length: MOST_BABIES }, (_, i) => babyFields(i + 1)).flat(),
]
export const birthFields = (isCorrection) => (isCorrection ? [...BIRTH_FIELDS, { name: 'reason', label: 'What was wrong', required: true, full: true, hint: 'What stands here now stays to be seen' }] : BIRTH_FIELDS)

/** A birth in the fields above. `toInput` turns a moment into what a time field shows. */
export function birthValues(birth, toInput) {
  const values = { bornAt: toInput(birth.babies[0].bornAt), way: birth.way, deliveredBy: birth.deliveredBy, bloodLossMl: birth.bloodLossMl, complications: birth.complications, count: birth.babies.length }
  for (const [index, baby] of birth.babies.entries()) {
    const no = index + 1
    for (const part of BABY_PARTS) values[`b${no}${part}`] = baby[part]
    values[`b${no}life`] = baby.isAlive ? 'ALIVE' : 'STILLBORN'
    if (index) values[`b${no}bornAt`] = toInput(baby.bornAt)
  }
  return values
}

/** The fields above as the backend reads them. */
export function birthPayload(values, toMoment) {
  const babies = Array.from({ length: Number(values.count) }, (_, index) => {
    const no = index + 1
    const isAlive = values[`b${no}life`] === 'ALIVE'
    const parts = BABY_PARTS.filter((part) => isAlive || !part.startsWith('apgar')).map((part) => [part, values[`b${no}${part}`]])
    const bornAt = values[`b${no}bornAt`]
    return { ...Object.fromEntries(parts), isAlive, ...(index && bornAt ? { bornAt: toMoment(bornAt) } : {}) }
  })
  const { way, deliveredBy, bloodLossMl, complications, reason } = values
  return { bornAt: toMoment(values.bornAt), way, deliveredBy, bloodLossMl, complications, reason, babies }
}

const { BIRTH, MISTAKE, ...otherEnds } = Object.fromEntries(Object.entries(PREGNANCY_ENDS).map(([key, { label }]) => [key, label]))
export const END_FIELDS = [
  { name: 'endedAs', label: 'How', type: 'select', options: toOptions({ ...otherEnds, ENDED: 'Ended by a doctor or by her choice', BIRTH: `${BIRTH} somewhere else`, MISTAKE }), required: true },
  { name: 'day', label: 'Day', type: 'date' },
  { name: 'note', label: 'Note', full: true, multiline: true, minRows: 2, hint: 'Where to, or what happened' },
]

export const BABY_NOTES = { FEEDING: 'Feeding', CHECK: 'Check', OTHER: 'Something else' }
export const BABY_NOTE_FIELDS = [
  { name: 'kind', label: 'About', type: 'select', options: toOptions(BABY_NOTES), required: true },
  number('weight', 'Weight (g)', { hint: 'If weighed' }),
  { name: 'text', label: 'Note', required: true, full: true, multiline: true, minRows: 3 },
]

/** Asked when a baby of the same name was born here the same day. */
export const ANOTHER_BABY_FIELD = { name: 'isAnother', label: 'This is a different baby', type: 'checkbox', full: true }
export const REGISTER_BABY_FIELDS = [
  { name: 'name', label: 'Name', required: true, full: true, hint: 'Can be changed by the front desk once the baby is named', when: (values) => !values.patientNo },
  number('patientNo', 'Or its patient number', { min: 1, full: true, hint: 'If the baby has a page already: the front desk registered it, or its birth stood in the wrong record' }),
]
/** Asked when that page has another phone number than the mother. */
export const THIS_BABY_FIELD = { name: 'isSure', label: 'I have checked: it is this baby', type: 'checkbox', full: true }
/** Asked when a baby of the birth that is cancelled has a page. */
export const WRONG_RECORD_FIELD = { name: 'isWrongRecord', label: 'The birth is in the wrong record. The baby keeps its page, without this mother', type: 'checkbox', full: true }
