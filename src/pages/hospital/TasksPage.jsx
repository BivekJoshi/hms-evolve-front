import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import DataTable from '../../components/common/DataTable.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import TaskActions from '../../components/team/TaskActions.jsx'
import TaskTitle from '../../components/team/TaskTitle.jsx'
import { ROLE_LABELS } from '../../constants/roles.js'
import { taskLists } from '../../constants/team.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useTaskForms, useTasks } from '../../hooks/useTeam.js'
import { formatMoment, formatPastDay } from '../../utils/hospitalTime.js'

const nameOf = (person, me) => (person.id === me.id ? 'You' : person.name)

/** What people asked of each other: mine, my role's, what I gave, and what is finished. */
function TasksPage() {
  const { user } = useAuth()
  const lists = taskLists(user.role)
  const [list, setList] = useState('MINE')
  const [page, setPage] = useState(1)
  const query = useTasks({ list, page })
  const forms = useTaskForms()
  const counts = query.data?.counts ?? {}
  const shown = query.data?.list ?? list // while the next list loads, this is still the one before
  const isClosed = shown === 'CLOSED'

  const columns = [
    { label: 'Task', render: (task) => <TaskTitle task={task} /> },
    ...(shown === 'MINE' || shown === 'ROLE' ? [] : [{ label: 'For', render: (task) => (task.assignee ? nameOf(task.assignee, user) : `Any ${ROLE_LABELS[task.role].toLowerCase()}`) }]),
    ...(shown === 'GIVEN' ? [] : [{ label: 'From', wide: true, render: (task) => nameOf(task.createdBy, user) }]),
    isClosed
      ? { label: 'Closed', render: (task) => <>{formatMoment(task.closedAt)}<Typography variant="body2" color="textSecondary">{nameOf(task.closedBy, user)}</Typography></> }
      : { label: 'By', nowrap: true, render: (task) => (task.dueOn ? <Typography variant="inherit" color={task.isLate ? 'error' : 'inherit'}>{formatPastDay(task.dueOn)}{task.isLate && ', late'}</Typography> : '—') },
    ...(isClosed ? [] : [{ label: 'Actions', align: 'right', nowrap: true, render: (task) => <TaskActions task={task} forms={forms} /> }]),
  ]

  return (
    <Box>
      <PageHeader
        title="Tasks"
        action={
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {counts.MINE > 0 && <Button color="inherit" onClick={forms.handOver} disabled={!forms.isReady}>Hand over</Button>}
            <Button variant="contained" onClick={forms.give} disabled={!forms.isReady}>New task</Button>
          </Box>
        }
      />
      <Tabs
        value={list}
        onChange={(event, next) => {
          setList(next)
          setPage(1)
        }}
        variant="scrollable"
        allowScrollButtonsMobile
        sx={{ mb: 2.5 }}
      >
        {Object.entries(lists).map(([key, { label }]) => (
          <Tab key={key} value={key} label={counts[key] ? `${label} (${counts[key]})` : label} />
        ))}
      </Tabs>
      {forms.change.error && !forms.dialogs.dialog && <Alert severity="error" sx={{ mb: 2 }}>{forms.change.error.message}</Alert>}
      <DataTable query={query} columns={columns} empty={lists[shown].empty} onPageChange={setPage} />
      <FormDialogs {...forms.dialogs} />
    </Box>
  )
}

export default TasksPage
