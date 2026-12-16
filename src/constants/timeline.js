import { STAY_OUTCOMES } from './admission.js'
import { APPOINTMENT_STATUS } from './booking.js'
import { IMAGING_STATUS } from './imaging.js'
import { LAB_STATUS } from './lab.js'
import { PAPER_KINDS, PATIENT_NOTES, REFERRAL_STATUS, RESUSCITATION, WARNING_KINDS, WOUND_KINDS } from './record.js'
import { SURGERY_STATUS } from './theatre.js'

// The words for services/hospital/patientTimeline.service.js in the backend.

const lowerFirst = (text) => text[0].toLowerCase() + text.slice(1)

/** What the history can be narrowed to. */
export const TIMELINE_GROUPS = {
  CARE: { label: 'Visits and stays', kinds: ['VISIT', 'STAY', 'OPERATION', 'REFERRAL', 'DEATH'] },
  NOTES: { label: 'Notes', kinds: ['CONSULTATION', 'NOTE', 'NURSING_NOTE', 'CARE_PLAN'] },
  MEDICINES: { label: 'Medicines', kinds: ['PRESCRIPTION', 'DOSE', 'VACCINATION'] },
  TESTS: { label: 'Tests', kinds: ['LAB', 'IMAGING'] },
  READINGS: { label: 'Readings and wounds', kinds: ['READINGS', 'WOUND'] },
  SAFETY: { label: 'Problems and warnings', kinds: ['PROBLEM', 'ALLERGY', 'WARNING', 'RESUSCITATION'] },
  PAPERS: { label: 'Papers', kinds: ['PAPER', 'CONSENT'] },
  MONEY: { label: 'Money', kinds: ['BILL', 'DEPOSIT'] },
}

/** Each kind's headline by its code, or one for all of them, and its status where it has one. `many` is for a list of kinds. */
export const TIMELINE_KINDS = {
  VISIT: { many: 'visits', says: 'Visit', status: APPOINTMENT_STATUS },
  CONSULTATION: { many: 'doctors’ notes', says: { VISIT: 'Doctor’s note', ROUND: 'Doctor’s round', DISCHARGE: 'Discharge summary' } },
  PRESCRIPTION: { many: 'prescriptions', says: 'Prescription' },
  STAY: { many: 'stays', says: { ADMITTED: 'Admitted', ...STAY_OUTCOMES } },
  READINGS: { many: 'readings', says: 'Readings' },
  DOSE: { many: 'medicines given', says: { GIVEN: 'Medicine given', HELD: 'Medicine held back', REFUSED: 'Medicine refused' } },
  NOTE: { many: 'notes', says: PATIENT_NOTES },
  NURSING_NOTE: { many: 'nursing notes', says: { NOTE: 'Nursing note', HANDOVER: 'Note for the next shift', WOUND: 'Nursing note on a wound' } },
  LAB: { many: 'lab tests', says: 'Lab tests', status: LAB_STATUS },
  IMAGING: { many: 'X-rays and scans', says: 'X-rays and scans', status: IMAGING_STATUS },
  OPERATION: { many: 'operations', says: 'Operation', status: SURGERY_STATUS },
  PROBLEM: { many: 'problems', says: { ADDED: 'Problem written down', RESOLVED: 'Problem over' } },
  ALLERGY: { many: 'allergies', says: 'Allergy written down' },
  WARNING: { many: 'warnings', says: Object.fromEntries(Object.entries(WARNING_KINDS).map(([kind, label]) => [kind, kind === 'OTHER' ? label : `Warning: ${lowerFirst(label)}`])) },
  RESUSCITATION: { many: 'decisions about resuscitation', says: Object.fromEntries(Object.entries(RESUSCITATION).map(([choice, { label }]) => [choice, `If the heart stops: ${label.startsWith('No CPR') ? `no${label.slice(2)}` : lowerFirst(label)}`])) },
  VACCINATION: { many: 'vaccinations', says: 'Vaccination' },
  WOUND: { many: 'wounds', says: Object.fromEntries(Object.entries(WOUND_KINDS).map(([kind, label]) => [kind, `${label} looked at`])) },
  CONSENT: { many: 'consents', says: { YES: 'Agreed', NO: 'Refused' } },
  CARE_PLAN: { many: 'care plans', says: { STARTED: 'Care plan started', REVIEW: 'Care plan looked at', HOLD: 'Care plan on hold', RESUME: 'Care plan goes on', ENDED: 'Care plan ended' } },
  REFERRAL: { many: 'referrals', says: 'Referral', status: REFERRAL_STATUS },
  PAPER: { many: 'papers', says: Object.fromEntries(Object.entries(PAPER_KINDS).map(([kind, label]) => [kind, kind === 'OTHER' ? 'Paper' : label])) },
  BILL: { many: 'bills', says: { PAID: 'Bill paid', REFUNDED: 'Bill paid, and refunded later' } },
  DEPOSIT: { many: 'deposits', says: { PAID_IN: 'Deposit paid in', PAID_OUT: 'Deposit given back' } },
  DEATH: { many: 'deaths', says: 'Died' },
}

export const sayEntry = ({ kind, code }) => {
  const { says } = TIMELINE_KINDS[kind]
  return typeof says === 'string' ? says : (says[code] ?? code)
}

/** "lab tests, bills and deposits" */
export const sayKinds = (kinds) => {
  const words = kinds.map((kind) => TIMELINE_KINDS[kind].many)
  return words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words[0]
}
