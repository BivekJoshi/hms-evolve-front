import { describeAge, formatPaperDay, formatTime } from '../utils/hospitalTime.js'

/** What a certificate says on paper (components/record/CertificateSheet.jsx), from the facts of the day it was written. */

const TITLES = { SICK_LEAVE: 'Sick leave certificate', FIT: 'Certificate of fitness', ATTENDED: 'Certificate of attendance', BIRTH: 'Hospital certificate of birth', DEATH: 'Hospital certificate of death' }
const CHILDREN = { MALE: 'a boy', FEMALE: 'a girl', OTHER: 'a child' }
const SEXES = { MALE: 'male', FEMALE: 'female', OTHER: null }

const daysIn = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / (24 * 60 * 60 * 1000)) + 1
const atMoment = (moment) => `on ${formatPaperDay(moment)} at ${formatTime(moment)}`

const UNOFFICIAL = (what) => `This is the hospital’s own paper. It is not the official registration of the ${what}, which is made at the ward office.`

/** Commas around what is said besides the name: "Sita Thapa, 30 years, female, is a patient", but "Sita Thapa is a patient". */
const withDetails = (name, details) => (details.some(Boolean) ? `${name}, ${details.filter(Boolean).join(', ')},` : name)

function whoIs({ paper, createdAt }) {
  const { patient } = paper
  // As old as on the day it was written, whenever it is printed, or as old as they became.
  const age = describeAge({ dateOfBirth: patient.dateOfBirth, diedAt: paper.death?.diedAt ?? createdAt })
  return withDetails(patient.name, [age, SEXES[patient.gender], patient.address && `of ${patient.address}`])
}

const DEATHS = {
  HERE: (death) => `died in this hospital ${atMoment(death.diedAt)}.`,
  ON_ARRIVAL: (death) => `was dead on arrival at this hospital. The time of death was taken as ${formatPaperDay(death.diedAt)}, ${formatTime(death.diedAt)}.`,
  ELSEWHERE: (death) => `died outside this hospital ${atMoment(death.diedAt)}.`,
}

function sayBirth({ childName, sex, bornAt, weight, length, motherName, motherAddress }) {
  const size = [weight && `weighed ${weight} g`, length && `was ${Number(length)} cm long`].filter(Boolean).join(' and ')
  return `This is to certify that ${withDetails(CHILDREN[sex], [childName])} was born in this hospital to ${withDetails(motherName, [motherAddress && `of ${motherAddress}`])} ${atMoment(bornAt)}.${size ? ` The baby ${size}.` : ''}`
}

const SAYS = {
  SICK_LEAVE: (row) => {
    const days = daysIn(row.fromDay, row.toDay)
    const time = days === 1 ? `on ${formatPaperDay(row.fromDay)}` : `from ${formatPaperDay(row.fromDay)} to ${formatPaperDay(row.toDay)}, ${days} days`
    return `This is to certify that ${whoIs(row)} is a patient of this hospital and needs rest ${time}.`
  },
  FIT: (row) => `This is to certify that ${whoIs(row)} was examined in this hospital and is fit for ${row.fitFor} from ${formatPaperDay(row.fromDay)}.`,
  ATTENDED: (row) => `This is to certify that ${whoIs(row)} was at this hospital as a patient on ${formatPaperDay(row.fromDay)}.`,
  BIRTH: ({ paper }) => sayBirth(paper.birth),
  DEATH: (row) => `This is to certify that ${whoIs(row)} ${DEATHS[row.paper.death.place](row.paper.death)}`,
  OTHER: () => null,
}

/** The code in two halves, easier to read out: "K7QM-4XPA". */
export const sayCode = (code) => `${code.slice(0, 4)}-${code.slice(4)}`

/** `{ title, about, paragraphs, notice, signature }` */
export function certificatePaper(row) {
  const { kind, title, text, paper } = row
  const { name, qualification, registrationNo } = paper.doctor
  const cause = paper.death?.cause
  return {
    title: title ?? TITLES[kind],
    // Papers in the doctor's own words say nowhere else whom they are about.
    about: kind === 'OTHER' ? whoIs(row).replace(/,$/, '') : null,
    paragraphs: [SAYS[kind](row), cause && `Cause of death: ${cause}`, text].filter(Boolean),
    notice: { BIRTH: UNOFFICIAL('birth'), DEATH: UNOFFICIAL('death') }[kind] ?? null,
    signature: [name, qualification, registrationNo && `Reg. no. ${registrationNo}`].filter(Boolean).join('\n'),
  }
}
