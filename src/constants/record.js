// Mirrors the backend's rules in services/hospital/{patientHealth,patientPaper,patientContact,wound,referral}.service.js.

import { hasMaternity } from '../helper/pregnancy.js'

const toOptions = (labels) => Object.entries(labels).map(([value, label]) => ({ value, label }))

const MEDICAL = 'vitals:record'
const DOCTORS = 'consultation:write'

/** The sections of a patient's record as its menu shows them. `needs` is the permission that opens one, and `isFor(record)` says whose record has it. */
export const RECORD_GROUPS = [
  { label: 'Overview', sections: [{ key: 'summary', label: 'Summary' }, { key: 'history', label: 'History' }] },
  {
    label: 'Medical',
    sections: [
      { key: 'visits', label: 'Visits' },
      { key: 'notes', label: 'Notes', needs: MEDICAL },
      { key: 'problems', label: 'Problems', needs: DOCTORS },
      { key: 'allergies', label: 'Allergies and warnings', needs: MEDICAL },
      { key: 'readings', label: 'Readings', needs: MEDICAL },
      { key: 'care-plans', label: 'Care plans', needs: MEDICAL },
      { key: 'diet', label: 'Diet and meals', needs: MEDICAL },
      { key: 'wounds', label: 'Wounds', needs: MEDICAL },
      { key: 'vaccinations', label: 'Vaccinations', needs: MEDICAL },
      { key: 'blood', label: 'Blood', needs: 'blood:give' },
      { key: 'maternity', label: 'Pregnancy and birth', needs: MEDICAL, isFor: hasMaternity },
    ],
  },
  { label: 'Medicines', sections: [{ key: 'medicines', label: 'Prescribed', needs: MEDICAL }, { key: 'doses', label: 'Given on the ward', needs: MEDICAL }] },
  {
    label: 'Tests and referrals',
    sections: [{ key: 'lab', label: 'Lab tests', needs: DOCTORS }, { key: 'scans', label: 'X-rays and scans', needs: DOCTORS }, { key: 'packages', label: 'Check-up packages', needs: 'package:view' }, { key: 'referrals', label: 'Referrals', needs: DOCTORS }],
  },
  {
    label: 'Records',
    sections: [
      { key: 'stays', label: 'Hospital stays', needs: 'admission:view' },
      { key: 'papers', label: 'Papers and consents' },
      { key: 'certificates', label: 'Certificates' },
      { key: 'photos', label: 'Photos', needs: MEDICAL },
      { key: 'contacts', label: 'Contacts' },
    ],
  },
  {
    label: 'Money',
    sections: [{ key: 'bills', label: 'Bills', needs: 'bill:view' }, { key: 'deposit', label: 'Deposit', needs: 'deposit:view' }, { key: 'insurance', label: 'Insurance', needs: 'patient:manage' }],
  },
]

export const RELATIONS = ['Mother', 'Father', 'Wife', 'Husband', 'Son', 'Daughter', 'Brother', 'Sister', 'Grandparent', 'Friend', 'Neighbour']

export const CONTACT_FIELDS = [
  { name: 'name', label: 'Name', required: true },
  { name: 'relation', label: 'Relation to the patient', required: true, suggestions: RELATIONS },
  { name: 'phone', label: 'Phone', type: 'tel', required: true },
  { name: 'address', label: 'Address' },
  { name: 'callFirst', label: 'Call first in an emergency', type: 'checkbox', full: true },
]

export const DOCTOR_ELSEWHERE_FIELDS = [
  { name: 'name', label: 'Name', required: true },
  {
    name: 'treats',
    label: 'What they treat',
    required: true,
    suggestions: ['Family doctor', 'Heart', 'Kidneys', 'Lungs', 'Diabetes', 'Cancer', 'Bones and joints', 'Nerves', 'Eyes', 'Skin', 'Mental health', 'Pregnancy', 'Children', 'Teeth'],
  },
  { name: 'place', label: 'Hospital or clinic' },
  { name: 'phone', label: 'Phone', type: 'tel' },
]

export const PAPER_KINDS = {
  ID_CARD: 'Identity card',
  INSURANCE: 'Insurance paper',
  CONSENT_FORM: 'Signed consent',
  REFERRAL_LETTER: 'Referral letter',
  DISCHARGE_SUMMARY: 'Discharge summary',
  LAB_REPORT: 'Lab report',
  SCAN_REPORT: 'X-ray or scan report',
  PRESCRIPTION: 'Prescription',
  PHOTO: 'Photo',
  OTHER: 'Something else',
}

export const PAPER_FIELDS = [
  { name: 'kind', label: 'Kind of paper', type: 'select', options: toOptions(PAPER_KINDS), required: true },
  { name: 'day', label: 'Date on the paper', type: 'date' },
  { name: 'title', label: 'Title', required: true, full: true, hint: 'For example, Blood test from Bir Hospital' },
  { name: 'file', label: 'Choose a file', type: 'file', required: true, full: true, hint: 'A photo or PDF' },
]

export const PHOTO_FIELDS = [
  { name: 'title', label: 'What it shows', required: true, full: true, hint: 'For example, Rash on the left arm' },
  { name: 'day', label: 'Taken on', type: 'date' },
  { name: 'file', label: 'Choose a photo', type: 'file', accept: 'image/jpeg,image/png', required: true, full: true },
]

/** Notes made on the patient's page, between visits and stays. */
export const PATIENT_NOTES = { PHONE: 'Phone call', RESULTS: 'Results talked over', FAMILY: 'Talk with the family', PLAN: 'What comes next', OTHER: 'Something else' }

export const PATIENT_NOTE_FIELDS = [
  { name: 'kind', label: 'About', type: 'select', options: toOptions(PATIENT_NOTES), required: true, full: true },
  { name: 'text', label: 'Note', required: true, full: true, multiline: true, minRows: 5 },
]
export const ADD_TO_NOTE_FIELDS = [{ name: 'text', label: 'What to add', required: true, full: true, multiline: true, minRows: 4 }]

/** Filled in by itself when the name is one of these. */
export const COMMON_PROBLEMS = {
  'High blood pressure': 'I10',
  'Type 2 diabetes': 'E11.9',
  'Type 1 diabetes': 'E10.9',
  Asthma: 'J45.9',
  COPD: 'J44.9',
  'Ischaemic heart disease': 'I25.9',
  'Heart failure': 'I50.9',
  'Chronic kidney disease': 'N18.9',
  'Underactive thyroid': 'E03.9',
  Epilepsy: 'G40.9',
  Tuberculosis: 'A16.9',
  'Rheumatoid arthritis': 'M06.9',
  Depression: 'F32.9',
  'Iron deficiency anaemia': 'D50.9',
}

export const PROBLEM_FIELDS = [
  { name: 'name', label: 'Problem', required: true, full: true, suggestions: Object.keys(COMMON_PROBLEMS) },
  { name: 'code', label: 'ICD-10 code', hint: 'Left blank, it is filled in for common problems' },
  { name: 'since', label: 'Since', type: 'date' },
  { name: 'note', label: 'Note', full: true, multiline: true, minRows: 2 },
]

export const CLOSE_PROBLEM_FIELDS = [
  { name: 'closedAs', label: 'Why', type: 'select', options: toOptions({ RESOLVED: 'It is over', MISTAKE: 'It was written by mistake' }), required: true },
  { name: 'note', label: 'Note', full: true },
]

const VACCINES = [
  'BCG', 'DPT-HepB-Hib', 'Polio (oral)', 'Polio (injected)', 'Pneumococcal', 'Rotavirus', 'Measles-Rubella', 'Japanese encephalitis', 'Typhoid',
  'HPV', 'Tetanus-diphtheria', 'Hepatitis B', 'Rabies', 'Influenza', 'COVID-19',
]

export const VACCINATION_FIELDS = [
  { name: 'vaccine', label: 'Vaccine', required: true, suggestions: VACCINES },
  { name: 'doseNo', label: 'Dose number', type: 'number' },
  { name: 'givenOn', label: 'Given on', type: 'date', required: true },
  { name: 'nextDueOn', label: 'Next dose due', type: 'date' },
  { name: 'givenHere', label: 'Given in this hospital', type: 'checkbox', full: true },
  { name: 'batchNo', label: 'Batch number', when: (values) => values.givenHere },
  { name: 'site', label: 'Where it went in', suggestions: ['Left arm', 'Right arm', 'Left thigh', 'Right thigh', 'By mouth'], when: (values) => values.givenHere },
  { name: 'note', label: 'Note', full: true },
]

export const REASON_FIELDS = [{ name: 'reason', label: 'Reason', required: true, full: true }]

export const WARNING_KINDS = {
  FALLS: 'May fall',
  INFECTION: 'Infection, keep apart',
  BEHAVIOUR: 'May be aggressive',
  PROTECTION: 'Needs protection',
  NEEDS_HELP: 'Needs help',
  AIRWAY: 'Difficult airway',
  OTHER: 'Warning',
}

export const WARNING_FIELDS = [
  { name: 'kind', label: 'About', type: 'select', options: toOptions(WARNING_KINDS), required: true },
  { name: 'untilDay', label: 'Until', type: 'date', hint: 'Blank means until someone ends it' },
  { name: 'detail', label: 'What to watch for or do', required: true, full: true, hint: 'For example, Two people to help them stand' },
]

export const RESUSCITATION = {
  EVERYTHING: { label: 'Do everything', color: 'success' },
  NO_CPR: { label: 'No CPR', color: 'error' },
  NO_BREATHING_TUBE: { label: 'No breathing tube', color: 'error' },
  NO_CPR_NO_TUBE: { label: 'No CPR, no breathing tube', color: 'error' },
  COMFORT_ONLY: { label: 'Comfort care only', color: 'error' },
}

export const RESUSCITATION_FIELDS = [
  { name: 'choice', label: 'What to do', type: 'select', options: Object.entries(RESUSCITATION).map(([value, { label }]) => ({ value, label })), required: true },
  { name: 'discussedWith', label: 'Talked over with', required: true, hint: 'The patient, and who of the family' },
  { name: 'reason', label: 'Reason', required: true, full: true, multiline: true, minRows: 2 },
]

export const WOUND_KINDS = { PRESSURE: 'Pressure sore', SURGICAL: 'Surgical wound', INJURY: 'Injury', BURN: 'Burn', DIABETIC: 'Diabetic ulcer', OTHER: 'Other wound' }

export const WOUND_FIELDS = [
  { name: 'kind', label: 'Kind', type: 'select', options: toOptions(WOUND_KINDS), required: true },
  { name: 'place', label: 'Where on the body', required: true, hint: 'For example, Left heel' },
  { name: 'since', label: 'Since', type: 'date' },
]

export const WOUND_FLUID = { NONE: 'No fluid', LITTLE: 'A little fluid', MODERATE: 'Some fluid', HEAVY: 'A lot of fluid' }

const millimetres = (name, label) => ({ name, label, type: 'number', min: 0 })

export const woundCheckFields = (kind) => [
  millimetres('length', 'Length (mm)'),
  millimetres('width', 'Width (mm)'),
  millimetres('depth', 'Depth (mm)'),
  { name: 'fluid', label: 'Fluid', type: 'select', options: toOptions(WOUND_FLUID) },
  ...(kind === 'PRESSURE'
    ? [{ name: 'stage', label: 'Stage', type: 'select', options: toOptions({ 1: '1, red skin', 2: '2, skin broken', 3: '3, through the skin', 4: '4, down to muscle or bone' }) }]
    : []),
  { name: 'nextOn', label: 'Look again on', type: 'date' },
  { name: 'looks', label: 'How it looks', full: true, multiline: true, minRows: 2 },
  { name: 'dressing', label: 'Dressing put on', full: true },
  { name: 'file', label: 'Add a photo', type: 'file', accept: 'image/jpeg,image/png', full: true },
]

export const CLOSE_WOUND_FIELDS = [
  { name: 'closedAs', label: 'Why', type: 'select', options: toOptions({ HEALED: 'It has healed', MISTAKE: 'It was written by mistake' }), required: true },
]

export const CONSENT_KINDS = {
  TREATMENT: 'Treatment',
  OPERATION: 'Operation',
  ANAESTHESIA: 'Anaesthesia',
  BLOOD: 'Blood transfusion',
  TEST: 'A test',
  SHARING: 'Sharing their records',
  PHOTOS: 'Photos',
  RESEARCH: 'Research',
  OTHER: 'Something else',
}

const someoneElse = (values) => values.decidedBy === 'OTHER'

export const CONSENT_FIELDS = [
  { name: 'kind', label: 'For', type: 'select', options: toOptions(CONSENT_KINDS), required: true },
  { name: 'answer', label: 'Answer', type: 'select', options: toOptions({ YES: 'Agreed', NO: 'Refused' }), required: true },
  { name: 'detail', label: 'What was explained', required: true, full: true, multiline: true, minRows: 2, hint: 'What will be done, and the risks they were told about' },
  { name: 'decidedBy', label: 'Who decided', type: 'select', options: toOptions({ PATIENT: 'The patient', OTHER: 'Someone for them' }), required: true },
  { name: 'untilDay', label: 'Counts until', type: 'date', hint: 'Blank means no end', when: (values) => values.answer !== 'NO' },
  { name: 'givenBy', label: 'Their name', required: true, when: someoneElse },
  { name: 'relation', label: 'Relation to the patient', required: true, suggestions: RELATIONS, when: someoneElse },
]

export const REFERRAL_STATUS = {
  SENT: { label: 'Waiting for an answer', color: 'warning' },
  ACCEPTED: { label: 'Accepted', color: 'info' },
  SEEN: { label: 'Answered', color: 'success' },
  DECLINED: { label: 'Declined', color: 'error' },
  CANCELLED: { label: 'Cancelled', color: 'default' },
}

/** A letter to another hospital is never accepted here: until the answer is written down, it is out. */
export const LETTER_STATUS = { ...REFERRAL_STATUS, SENT: { label: 'Letter sent', color: 'info' } }

export const REFERRAL_LISTS = {
  IN: { label: 'To me', empty: 'Nobody has referred a patient to you who is still waiting.' },
  OUT: { label: 'From me', empty: 'You have not referred anyone yet. Open a patient to refer them.' },
  BOOK: { label: 'To book', empty: 'No accepted referral is waiting for an appointment.' },
}

/** `doctors` are the colleagues to choose from. */
/** `elsewhere` are the patient's doctors outside this hospital, offered while typing. */
export const referralFields = (doctors, elsewhere = []) => [
  {
    name: 'to',
    label: 'Refer to',
    type: 'select',
    options: [...doctors.map((doctor) => ({ value: String(doctor.id), label: [doctor.name, doctor.specialty].filter(Boolean).join(', ') })), { value: 'OUTSIDE', label: 'Another hospital, by letter' }],
    required: true,
    full: true,
  },
  { name: 'toPlace', label: 'Hospital or doctor', required: true, full: true, suggestions: elsewhere.map(({ name, place }) => [name, place].filter(Boolean).join(', ')), when: (values) => values.to === 'OUTSIDE' },
  { name: 'reason', label: 'What you ask for', required: true, full: true, hint: 'For example, Please look at the heart murmur' },
  { name: 'summary', label: 'The story so far', required: true, full: true, multiline: true, minRows: 4, hint: 'Findings, results and treatment until now' },
  { name: 'isUrgent', label: 'Urgent', type: 'checkbox', full: true },
]

export const REPLY_FIELDS = [{ name: 'reply', label: 'Answer', required: true, full: true, multiline: true, minRows: 4 }]

export const DEATH_PLACES = { HERE: 'In this hospital', ON_ARRIVAL: 'Was dead on arrival', ELSEWHERE: 'Somewhere else' }

export const DEATH_FIELDS = [
  { name: 'diedAt', label: 'Time of death', type: 'datetime-local', required: true },
  { name: 'place', label: 'Where', type: 'select', options: toOptions(DEATH_PLACES), required: true },
  { name: 'cause', label: 'Cause of death', required: true, full: true, multiline: true, minRows: 2 },
  { name: 'isPoliceCase', label: 'The police have to be told', type: 'checkbox', full: true, hint: 'An accident, violence, or no known cause' },
  { name: 'toldTo', label: 'Who of the family was told', full: true },
  { name: 'note', label: 'Note', full: true },
]
