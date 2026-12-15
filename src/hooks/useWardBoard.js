import { useEffect, useReducer } from 'react'
import useMediaQuery from '@mui/material/useMediaQuery'
import {
  INCOMING_PATIENTS,
  INITIAL_BEDS,
  NEXT_BED_STATUS,
  WARD_BOARD_TICK_MS,
} from '../constants/wardBoard.js'

function describe(bed) {
  if (bed.status === 'cleaning') return `Bed ${bed.bed} discharged, sent for cleaning`
  if (bed.status === 'free') return `Bed ${bed.bed} cleaned, ready for admission`
  return `${bed.patient} admitted to bed ${bed.bed}`
}

function boardReducer(state, { index, incoming }) {
  const target = state.beds[index]
  const status = NEXT_BED_STATUS[target.status]
  const updated = { ...target, status, patient: status === 'occupied' ? incoming : null }
  return {
    beds: state.beds.map((bed, i) => (i === index ? updated : bed)),
    lastUpdate: describe(updated),
  }
}

// Simulates a live ward: every tick one bed moves to its next status.
// Stays still when the user prefers reduced motion.
export default function useWardBoard() {
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [{ beds, lastUpdate }, dispatch] = useReducer(boardReducer, {
    beds: INITIAL_BEDS,
    lastUpdate: 'Bed 303 cleaned, ready for admission',
  })

  useEffect(() => {
    if (reduceMotion) return undefined

    let tick = 0
    const timer = setInterval(() => {
      dispatch({
        index: Math.floor(Math.random() * INITIAL_BEDS.length),
        incoming: INCOMING_PATIENTS[tick++ % INCOMING_PATIENTS.length],
      })
    }, WARD_BOARD_TICK_MS)

    return () => clearInterval(timer)
  }, [reduceMotion])

  const counts = beds.reduce((acc, bed) => ({ ...acc, [bed.status]: (acc[bed.status] || 0) + 1 }), {})

  return { beds, counts, lastUpdate }
}
