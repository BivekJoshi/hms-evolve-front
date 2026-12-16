import { tokens } from '../theme/tokens.js'

export const BED_STATUS = {
  occupied: { label: 'Occupied', bar: tokens.ink, bg: tokens.surface, text: tokens.ink },
  cleaning: { label: 'Cleaning', bar: tokens.amber, bg: tokens.amberTint, text: tokens.amberInk },
  free: { label: 'Free', bar: tokens.good, bg: tokens.goodTint, text: tokens.good },
}

// Order a bed moves through: discharged patient -> cleaning -> free -> new admission.
export const NEXT_BED_STATUS = { occupied: 'cleaning', cleaning: 'free', free: 'occupied' }

// Ward boards show initials, not names.
export const INCOMING_PATIENTS = ['N.B.', 'P.G.', 'K.L.', 'S.R.', 'D.M.', 'A.J.', 'T.H.', 'B.C.']

export const INITIAL_BEDS = [
  { bed: '301', status: 'occupied', patient: 'A.S.' },
  { bed: '302', status: 'occupied', patient: 'M.T.' },
  { bed: '303', status: 'free', patient: null },
  { bed: '304', status: 'occupied', patient: 'R.K.' },
  { bed: '305', status: 'cleaning', patient: null },
  { bed: '306', status: 'occupied', patient: 'J.P.' },
  { bed: '307', status: 'occupied', patient: 'L.D.' },
  { bed: '308', status: 'free', patient: null },
  { bed: '309', status: 'occupied', patient: 'H.W.' },
  { bed: '310', status: 'occupied', patient: 'E.N.' },
  { bed: '311', status: 'cleaning', patient: null },
  { bed: '312', status: 'occupied', patient: 'G.F.' },
]

export const WARD_BOARD_TICK_MS = 2600
