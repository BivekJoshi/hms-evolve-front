import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import FormDialogs from '../common/FormDialogs.jsx'
import Panel from '../common/Panel.jsx'
import { ROLE_LABELS } from '../../constants/roles.js'
import { usePatientTasks, useTaskForms } from '../../hooks/useTeam.js'
import { tokens } from '../../theme/tokens.js'
import { formatPastDay } from '../../utils/hospitalTime.js'
import TaskActions from './TaskActions.jsx'
import TaskTitle from './TaskTitle.jsx'

/** What is still to do about one patient, and who does it. */
function TasksPanel({ patient }) {
  const { data: tasks, error } = usePatientTasks(patient.id)
  const forms = useTaskForms(patient)
  const problem = error ?? (forms.dialogs.dialog ? null : forms.change.error)

  return (
    <Panel title="Tasks" action={!patient.diedAt && <Button size="small" variant="outlined" onClick={forms.give} disabled={!forms.isReady}>Add</Button>}>
      {problem && <Alert severity="error" sx={{ mb: 1.5 }}>{problem.message}</Alert>}
      {!tasks && !error && <Skeleton height={44} />}
      {tasks?.length === 0 && <Typography color="textSecondary">Nothing to do.</Typography>}
      {tasks?.map((task) => (
        <Box key={task.id} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, py: 1.25, '&:not(:first-of-type)': { borderTop: `1px solid ${tokens.lineSoft}` }, '&:first-of-type': { pt: 0 }, '&:last-of-type': { pb: 0 } }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <TaskTitle task={task} showPatient={false} />
            <Typography variant="body2" color={task.isLate ? 'error' : 'textSecondary'}>
              {[task.assignee?.name ?? `Any ${ROLE_LABELS[task.role].toLowerCase()}`, task.dueOn && `by ${formatPastDay(task.dueOn)}`].filter(Boolean).join(', ')}
            </Typography>
          </Box>
          <TaskActions task={task} forms={forms} />
        </Box>
      ))}
      <FormDialogs {...forms.dialogs} />
    </Panel>
  )
}

export default TasksPanel
