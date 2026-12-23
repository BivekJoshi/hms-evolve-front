import StatusChip from '../common/StatusChip.jsx'
import { EMERGENCY_MARKS } from '../../constants/emergency.js'

/** What stands out about somebody in the emergency department, beside their name. */
function EmergencyMarks({ visit }) {
  const marks = [visit.patient.isUnknown && 'UNKNOWN', visit.isPoliceCase && 'POLICE', visit.patient.diedAt && 'DIED'].filter(Boolean)
  return marks.map((mark) => <StatusChip key={mark} status={mark} meta={EMERGENCY_MARKS} />)
}

export default EmergencyMarks
