import { useParams } from 'react-router'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import ActionRow from '../../components/common/ActionRow.jsx'
import Columns from '../../components/common/Columns.jsx'
import FormDialogs from '../../components/common/FormDialogs.jsx'
import PageLoader from '../../components/common/PageLoader.jsx'
import Panel from '../../components/common/Panel.jsx'
import RecordHeader from '../../components/common/RecordHeader.jsx'
import StatusChip from '../../components/common/StatusChip.jsx'
import EntryList from '../../components/record/EntryList.jsx'
import { assignFields, CLOSE_INCIDENT_FIELDS, FINDING_FIELDS, HARM, INCIDENT_KINDS, INCIDENT_STATUS, INCIDENT_STEPS, REOPEN_FIELDS } from '../../constants/incident.js'
import { ROLE_LABELS } from '../../constants/roles.js'
import { TASK_STATUS, taskFields, toReceiver } from '../../constants/team.js'
import { newRequestKey } from '../../helper/billMath.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useFormDialog } from '../../hooks/useFormDialog.js'
import { useFollowIncident, useIncident, useIncidentOptions } from '../../hooks/useIncidents.js'
import { formatMoment, formatPastDay } from '../../utils/hospitalTime.js'

const sayTask = ({ assignee, role, dueOn, status, result }) =>
  [assignee ?? (role && `Any ${ROLE_LABELS[role].toLowerCase()}`), dueOn && `by ${formatPastDay(dueOn)}`, status === 'OPEN' && 'not done yet', result].filter(Boolean).join(', ')

/** One incident and its follow-up, for the admins and whoever was asked to look into it. Nothing written here is changed later. */
function IncidentPage() {
  const { incidentId } = useParams()
  const { user } = useAuth()
  const { data: incident, isPending, error } = useIncident(incidentId)
  const { data: options } = useIncidentOptions()
  const dialogs = useFormDialog({ follow: useFollowIncident() })

  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>

  const { id, status, canManage, entries, patient, staff } = incident
  const isClosed = status === 'CLOSED'
  const people = options?.staff ?? []
  const ask = (step, form) => dialogs.open('follow', { ...form, toPayload: (values) => ({ id, step, ...(form.toPayload ? form.toPayload(values) : values) }) })

  const assign = () =>
    ask('assign', {
      title: 'Who looks into it?',
      text: 'They can then read this report and write down what they find.',
      fields: assignFields(people.filter((person) => person.id !== staff?.id)),
      toPayload: ({ assigneeId }) => ({ assigneeId: Number(assigneeId) }),
      submitLabel: 'Ask them',
    })
  const find = () => ask('findings', { title: 'Write down what was found', fields: FINDING_FIELDS, submitLabel: 'Save finding' })
  const giveTask = () => {
    const requestKey = newRequestKey()
    ask('tasks', {
      title: 'Something to do because of it',
      text: 'It becomes a task like any other. The task does not say what happened, so leave names out.',
      fields: taskFields(people, user.id),
      toPayload: ({ to, ...values }) => ({ ...values, ...toReceiver(to), requestKey }),
      submitLabel: 'Give task',
    })
  }
  const close = () => ask('close', { title: 'Close this incident', fields: CLOSE_INCIDENT_FIELDS, submitLabel: 'Close incident' })
  const reopen = () => ask('reopen', { title: 'Open this incident again', fields: REOPEN_FIELDS, submitLabel: 'Open again' })

  return (
    <>
      <RecordHeader
        name={`${INCIDENT_KINDS[incident.kind]}, no. ${incident.incidentNo}`}
        status={<><StatusChip status={status} meta={INCIDENT_STATUS} /><StatusChip status={incident.harm} meta={HARM} /></>}
        facts={[
          ['When', formatMoment(incident.happenedAt)],
          ['Where', incident.place],
          ['Patient', patient && `${patient.name}, no. ${patient.patientNo}`],
          ['Staff', staff?.name],
          ['Reported by', incident.reportedBy ?? 'Without a name'],
          ['Reported', incident.reportedBy ? formatMoment(incident.createdAt) : formatPastDay(incident.createdAt)], // without a name only the day is kept
          ['Looks into it', incident.assignee?.name],
        ]}
      />
      <Columns
        sideWidth="minmax(0, 1fr)"
        side={
          <Panel title="Follow-up">
            <EntryList
              empty="Nobody has looked into it yet."
              items={entries.map((entry) => ({
                id: entry.id,
                title: INCIDENT_STEPS[entry.kind],
                chip: entry.task && TASK_STATUS[entry.task.status] && <StatusChip status={entry.task.status} meta={TASK_STATUS} />,
                lines: [entry.text, entry.task && sayTask(entry.task)],
                by: `${entry.writtenBy}, ${formatMoment(entry.createdAt)}`,
              }))}
            />
          </Panel>
        }
      >
        <ActionRow>
          {!isClosed && canManage && <Button variant={incident.assignee ? 'outlined' : 'contained'} onClick={assign} disabled={!options}>{incident.assignee ? 'Ask somebody else' : 'Ask somebody to look into it'}</Button>}
          {!isClosed && <Button variant="outlined" onClick={find}>Write a finding</Button>}
          {!isClosed && <Button variant="outlined" onClick={giveTask} disabled={!options}>Give a task</Button>}
          {!isClosed && canManage && <Button color="inherit" onClick={close}>Close</Button>}
          {isClosed && canManage && <Button variant="outlined" onClick={reopen}>Open again</Button>}
        </ActionRow>
        <Panel title="What happened">
          <Typography sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{incident.text}</Typography>
        </Panel>
        {incident.doneAtOnce && (
          <Panel title="What was done at once">
            <Typography sx={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{incident.doneAtOnce}</Typography>
          </Panel>
        )}
      </Columns>
      <FormDialogs {...dialogs} />
    </>
  )
}

export default IncidentPage
