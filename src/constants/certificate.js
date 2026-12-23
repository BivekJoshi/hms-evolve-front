// Mirrors services/hospital/certificate.service.js in the backend.

export const CERTIFICATE_KINDS = {
  SICK_LEAVE: 'Sick leave',
  FIT: 'Fit for work or school',
  ATTENDED: 'Was here',
  BIRTH: 'Birth',
  DEATH: 'Death',
  OTHER: 'In your own words',
}

/** What a certificate is called in a list. */
export const certificateName = ({ kind, title }) => title ?? CERTIFICATE_KINDS[kind]

export const CERTIFICATE_STATUS = { CANCELLED: { label: 'Cancelled', color: 'error' }, OUTDATED: { label: 'Record changed since', color: 'warning' } }
/** What to mark one with in a list, if anything. */
export const statusOf = ({ cancelledAt, isOutdated }) => (cancelledAt && 'CANCELLED') || (isOutdated && 'OUTDATED') || null

const isKind = (...kinds) => (values) => kinds.includes(values.kind)

/** `can` says which births and whether a death can be certified, `babies` are options to choose from. */
export const certificateFields = ({ babies, death }) => [
  {
    name: 'kind',
    label: 'Kind',
    type: 'select',
    options: Object.entries(CERTIFICATE_KINDS)
      .filter(([kind]) => (kind !== 'BIRTH' || babies.length) && (kind !== 'DEATH' || death))
      .map(([value, label]) => ({ value, label })),
    required: true,
    full: true,
  },
  { name: 'babyId', label: 'Baby', type: 'select', options: babies, required: true, full: true, when: isKind('BIRTH') },
  { name: 'title', label: 'What the paper is called', required: true, full: true, when: isKind('OTHER') },
  { name: 'fitFor', label: 'Fit for', required: true, suggestions: ['work', 'school', 'light work', 'sport', 'travel'], when: isKind('FIT') },
  { name: 'fromDay', label: 'From', type: 'date', required: true, when: isKind('SICK_LEAVE', 'FIT') },
  { name: 'toDay', label: 'Until, that day included', type: 'date', required: true, when: isKind('SICK_LEAVE') },
  { name: 'day', label: 'Day', type: 'date', required: true, hint: 'There must be a visit or stay on it', when: isKind('ATTENDED') },
  { name: 'withCause', label: 'Print the cause of death', type: 'checkbox', full: true, when: isKind('DEATH') },
  { name: 'text', label: 'What it says', required: true, full: true, multiline: true, minRows: 5, when: isKind('OTHER') },
  { name: 'more', label: 'Anything to add', full: true, multiline: true, minRows: 2, hint: 'Printed on the paper. Name the illness only if the patient agrees', when: (values) => values.kind && values.kind !== 'OTHER' },
  { name: 'othersMayPrint', label: 'The front desk, nurses and the admin may open and print it', type: 'checkbox', full: true, hint: 'Without this they see only that there is one' },
]

export const certificatePayload = ({ kind, babyId, title, fitFor, fromDay, toDay, day, withCause, text, more, othersMayPrint }) => ({
  kind,
  othersMayPrint,
  text: kind === 'OTHER' ? text : more,
  ...(kind === 'BIRTH' && { babyId: Number(babyId) }),
  ...(kind === 'OTHER' && { title }),
  ...(kind === 'FIT' && { fitFor, fromDay }),
  ...(kind === 'SICK_LEAVE' && { fromDay, toDay }),
  ...(kind === 'ATTENDED' && { fromDay: day }),
  ...(kind === 'DEATH' && { withCause }),
})
