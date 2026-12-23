import { COMPONENTS } from '../constants/blood.js'

/** "O+ red cells, 300 ml" */
export const sayBlood = ({ bloodGroup, component, volumeMl }) => [`${bloodGroup} ${COMPONENTS[component].toLowerCase()}`, volumeMl && `${volumeMl} ml`].filter(Boolean).join(', ')

/** Where a unit that was kept for a patient has got to. */
export function matchState({ result, issuedAt, endedAt, transfusion }) {
  if (transfusion?.reaction) return 'REACTION'
  if (transfusion) return transfusion.endedAt ? 'GIVEN' : 'RUNNING'
  if (result === 'INCOMPATIBLE') return 'NO_MATCH'
  if (endedAt) return 'ENDED'
  return issuedAt ? 'ISSUED' : 'KEPT'
}

/** What is wrong with a unit that was kept, given out or given; null if nothing is. */
export function unitTrouble({ unit, endedAt, transfusion }) {
  if (endedAt) return null
  if (unit.isBlocked || unit.blockedAt) {
    if (!transfusion) return 'This unit is blocked for good. Do not give it, and bring it back.'
    return transfusion.endedAt ? 'It turned out later that this unit was not safe.' : 'This unit is not safe. Stop it now.'
  }
  if (transfusion) return null
  return { HELD: 'The laboratory holds this unit back. Do not give it now.', EXPIRED: 'This unit has expired. Do not give it.' }[unit.state] ?? null
}

export const MATCH_STATE = {
  KEPT: { label: 'Kept for the patient', color: 'info' },
  ISSUED: { label: 'Given out', color: 'warning' },
  RUNNING: { label: 'Running', color: 'warning' },
  GIVEN: { label: 'Given', color: 'success' },
  REACTION: { label: 'Reaction', color: 'error' },
  NO_MATCH: { label: 'Did not match', color: 'error' },
  ENDED: { label: 'Not used', color: 'default' },
}
