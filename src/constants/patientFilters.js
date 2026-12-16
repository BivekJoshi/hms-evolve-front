// What the patient list can be narrowed by. Mirrors the backend's services/hospital/patientFilter.service.js.

/** Every filter, as it stands in the page's address. Blank means it is not used. */
export const NO_FILTERS = {
  search: '',
  problem: '',
  seen: '',
  seenFrom: '',
  seenTo: '',
  department: '',
  doctor: '',
  gender: '',
  ageFrom: '',
  ageTo: '',
  address: '',
  standing: '',
  insurance: '',
  registeredFrom: '',
  registeredTo: '',
}

/** When they were last here: in the last `within` days, or more than `before` days ago. */
export const SEEN_PERIODS = {
  TODAY: { label: 'Today', within: 1 },
  WEEK: { label: 'In the last 7 days', within: 7 },
  MONTH: { label: 'In the last 30 days', within: 30 },
  QUARTER: { label: 'In the last 90 days', within: 90 },
  OVER_HALF_YEAR: { label: 'Over 6 months ago', before: 183 },
  OVER_YEAR: { label: 'Over a year ago', before: 365 },
  NEVER: { label: 'Never yet' },
  DATES: { label: 'Between two dates' },
}

export const STANDINGS = { IN_BED: 'In a bed now', BOOKED: 'Has a booking', DIED: 'Died' }

export const INSURED = { ANY: 'Insured', NONE: 'Not insured' }
