import { Link as RouterLink } from 'react-router'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import StatusChip from '../common/StatusChip.jsx'
import { TASK_STATUS } from '../../constants/team.js'
import { patientPath } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'

const URGENT = { URGENT: { label: 'Urgent', color: 'error' } }

/** What a task asks for, with its note, what came of it, and the patient it is about. */
function TaskTitle({ task, showPatient = true }) {
  const { can } = useAuth()
  const patient = showPatient && task.patient
  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 1, rowGap: 0.5 }}>
        <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{task.title}</Typography>
        {task.isUrgent && task.status === 'OPEN' && <StatusChip status="URGENT" meta={URGENT} />}
        {task.status !== 'OPEN' && <StatusChip status={task.status} meta={TASK_STATUS} />}
      </Box>
      {patient &&
        (can('record:view') ? (
          <Link component={RouterLink} to={patientPath(patient.id)} variant="body2">{patient.name}</Link>
        ) : (
          <Typography variant="body2">{`${patient.name}, patient ${patient.patientNo}`}</Typography>
        ))}
      {task.note && <Typography variant="body2" color="textSecondary" sx={{ overflowWrap: 'anywhere', whiteSpace: 'pre-line' }}>{task.note}</Typography>}
      {task.result && <Typography variant="body2" sx={{ overflowWrap: 'anywhere', whiteSpace: 'pre-line' }}>{task.result}</Typography>}
    </>
  )
}

export default TaskTitle
