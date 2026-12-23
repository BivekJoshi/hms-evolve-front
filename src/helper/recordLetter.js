import { CONSENT_KINDS, DEATH_PLACES } from '../constants/record.js'
import { formatPaperDay, formatPaperMoment } from '../utils/hospitalTime.js'
import { patientFacts } from './patient.js'

/** What goes on paper from a patient's record (components/record/LetterSheet.jsx). */

const about = (patient) => [['Patient', patient.name], ...patientFacts(patient), ['Phone', patient.phone], ['Address', patient.address]]

const signature = ({ name, qualification, registrationNo }) => [name, qualification, registrationNo && `Reg. no. ${registrationNo}`].filter(Boolean).join('\n')

export const referralLetter = ({ patient, health, notes }, referral) => ({
  title: `Referral ${referral.referralNo}${referral.isUrgent ? ', urgent' : ''}`,
  facts: [...about(patient), ['Date', formatPaperDay(referral.createdAt)], ['To', referral.to ? [referral.to.name, referral.to.specialty].filter(Boolean).join(', ') : referral.toPlace]],
  sections: [
    ['What we ask for', referral.reason],
    ['The story so far', referral.summary],
    ['Known problems', notes.problems.filter((problem) => !problem.closedAt).map((problem) => [problem.name, problem.code && `(${problem.code})`].filter(Boolean).join(' ')).join(', ')],
    ['Allergies', health.allergies.map(({ substance, reaction }) => (reaction ? `${substance} (${reaction})` : substance)).join(', ') || (health.allergiesChecked ? 'None, the patient was asked' : 'Not asked yet')],
  ],
  signatures: [signature(referral.from)],
})

export const consentForm = ({ patient }, consent) => ({
  title: `Consent: ${CONSENT_KINDS[consent.kind].toLowerCase()}`,
  facts: [...about(patient), ['Date', formatPaperDay(consent.createdAt)], ['Counts until', consent.untilDay && formatPaperDay(consent.untilDay)]],
  sections: [
    ['What was explained', consent.detail],
    ['Answer', consent.isGiven ? 'I have understood this, could ask questions, and agree.' : 'I have understood this, could ask questions, and refuse. I know what can happen without it.'],
  ],
  signatures: [`${consent.givenBy}${consent.relation ? `\n${consent.relation} of the patient` : '\nPatient'}`, `${consent.takenBy}\nExplained by`],
})

export const deathNote = ({ patient }, death) => ({
  title: 'Note of death',
  facts: [...about(patient), ['Died', formatPaperMoment(death.diedAt)], ['Where', DEATH_PLACES[death.place]], ['Police', death.isPoliceCase ? 'To be told' : null]],
  sections: [['Cause of death', death.cause], ['Told', death.toldTo], ['Note', death.note]],
  signatures: [death.recordedBy],
})
