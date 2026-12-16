import { Link as RouterLink } from 'react-router'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import ContactsPanel from './ContactsPanel.jsx'
import EntryList from './EntryList.jsx'
import ProblemsPanel from './ProblemsPanel.jsx'
import VisitsPanel from './VisitsPanel.jsx'
import Columns from '../common/Columns.jsx'
import Panel from '../common/Panel.jsx'
import StatusChip from '../common/StatusChip.jsx'
import TasksPanel from '../team/TasksPanel.jsx'
import { patientPath } from '../../constants/routes.js'
import { describeDose, describeVitals } from '../../constants/visit.js'
import { PLAN_STATES, planStateOf } from '../../constants/wardChart.js'
import { useSection } from '../../hooks/useRecords.js'
import { formatPastMoment, hospitalDay } from '../../utils/hospitalTime.js'

const RECENT = 5

const All = ({ patientId, view }) => <Button size="small" component={RouterLink} to={patientPath(patientId, view)} sx={{ minWidth: 0 }}>All</Button>

/** The short form of a section, with the way to all of it. */
function Short({ patientId, part, view, title, children }) {
  const { data, error } = useSection(patientId, part)
  return (
    <Panel title={title} action={<All patientId={patientId} view={view} />}>
      {error && <Alert severity="error">{error.message}</Alert>}
      {!data && !error && <Skeleton height={44} />}
      {data && children(data)}
    </Panel>
  )
}

/** What to know about the patient at a glance. Each part leads to its section. */
function SummarySection({ record, ask }) {
  const { patient, appointments, contacts, health, notes } = record
  const today = hospitalDay()
  const visits = <VisitsPanel appointments={appointments.slice(0, RECENT)} action={appointments.length > RECENT && <All patientId={patient.id} view="visits" />} />
  const people = <ContactsPanel contacts={contacts} ask={ask} />
  const tasks = <TasksPanel patient={patient} />

  if (!health) return <Columns side={<>{tasks}{people}</>} sideWidth="minmax(0, 1fr)">{visits}</Columns>

  return (
    <Columns
      sideWidth="minmax(0, 1fr)"
      side={
        <>
          <Short patientId={patient.id} part="readings" view="readings" title="Latest readings">
            {({ rows: [latest] }) =>
              latest ? (
                <>
                  <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 1.5 }}>
                    {describeVitals(latest).map(([label, text]) => (
                      <Box key={label}>
                        <Typography component="dt" sx={{ fontSize: '0.8rem', color: 'text.secondary' }}>{label}</Typography>
                        <Typography component="dd" sx={{ m: 0, fontWeight: 700 }}>{text}</Typography>
                      </Box>
                    ))}
                  </Box>
                  <Typography variant="body2" color="textSecondary" sx={{ mt: 1.5 }}>{latest.recordedBy}, {formatPastMoment(latest.createdAt)}</Typography>
                </>
              ) : (
                <Typography color="textSecondary">None taken.</Typography>
              )
            }
          </Short>
          {tasks}
          {visits}
          {people}
        </>
      }
    >
      {notes && <ProblemsPanel problems={notes.problems.filter((problem) => !problem.closedAt)} ask={ask} />}
      <Short patientId={patient.id} part="medicines" view="medicines" title="Takes now">
        {({ rows }) => (
          <EntryList
            empty="Nothing that was prescribed here."
            items={rows.flatMap((row) => row.medicines.filter((medicine) => medicine.isTaken).map((medicine) => ({ id: medicine.id, title: medicine.name, by: describeDose(medicine) })))}
          />
        )}
      </Short>
      <Short patientId={patient.id} part="care-plans" view="care-plans" title="Care plans">
        {({ rows }) => (
          <EntryList
            empty="None running."
            items={rows.filter((plan) => !plan.endedAt).map((plan) => ({ id: plan.id, title: plan.problem, chip: <StatusChip status={planStateOf(plan, today)} meta={PLAN_STATES} />, lines: [plan.goal] }))}
          />
        )}
      </Short>
    </Columns>
  )
}

export default SummarySection
