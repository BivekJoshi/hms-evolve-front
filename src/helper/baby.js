import { newRequestKey } from './billMath.js'
import { BABY_NOTE_FIELDS } from '../constants/maternity.js'
import { formatPastMoment } from '../utils/hospitalTime.js'

/** What was seen of a baby at birth, for Facts. */
export const babyFacts = (baby) => [
  ['Born', formatPastMoment(baby.bornAt)],
  ['Weight', baby.weight && `${baby.weight} g`],
  ['Length', baby.length && `${baby.length} cm`],
  ['Head', baby.headSize && `${baby.headSize} cm`],
  ['Apgar at 1, 5, 10 min', [baby.apgar1, baby.apgar5, baby.apgar10].some(Number.isFinite) && [baby.apgar1, baby.apgar5, baby.apgar10].map((score) => score ?? '–').join(', ')],
]

/** Asks for a note, on the mother's page or the baby's own. */
export const addBabyNote = (ask, baby) => {
  const requestKey = newRequestKey()
  ask({ title: 'Note about the baby', fields: BABY_NOTE_FIELDS, change: (values) => ({ part: `babies/${baby.id}/notes`, values: { ...values, requestKey } }), submitLabel: 'Save note' })
}
