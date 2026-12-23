import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Columns from '../common/Columns.jsx'
import DataTable from '../common/DataTable.jsx'
import Figures from '../common/Figures.jsx'
import PriorityMark from '../emergency/PriorityMark.jsx'
import ComparedWith from './ComparedWith.jsx'
import { CAME_BY, OUTCOME_LABELS } from '../../constants/emergency.js'
import { describeChange } from '../../helper/compare.js'
import { formatMinutes } from '../../utils/format.js'

const priorityColumns = [
  { label: 'Urgency at first', render: (row) => <PriorityMark priority={row.priority} withLabel /> },
  { label: 'Came', align: 'right', render: (row) => row.came },
  { label: 'Half waited under', align: 'right', nowrap: true, render: (row) => formatMinutes(row.half) },
  { label: 'Longest', align: 'right', nowrap: true, wide: true, render: (row) => formatMinutes(row.longest) },
  { label: 'Allowed', align: 'right', nowrap: true, wide: true, render: (row) => formatMinutes(row.minutes) },
  { label: 'In time', align: 'right', nowrap: true, wide: true, render: (row) => (row.minutes === null || row.minutes === undefined ? '—' : row.inTime) },
]

const counted = (label) => [
  { label, render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> },
  { label: 'Patients', align: 'right', render: (row) => row.count },
]
const rowsOf = (labels, counts) => Object.entries(labels).map(([key, name]) => ({ key, name, count: counts[key] ?? 0 })).filter((row) => row.count > 0)

/** Who came to the emergency department, how fast a doctor was there, and how it ended. */
function EmergencyReport({ data }) {
  const { totals, priorities, cameBy, outcomes, before } = data
  const earlier = before?.totals
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      <Figures
        items={[
          { label: 'Came', value: totals.came, was: describeChange(totals.came, earlier?.came), note: totals.stillHere ? `${totals.stillHere} still here` : undefined },
          { label: 'Half saw a doctor within', value: formatMinutes(totals.half), was: describeChange(totals.half, earlier?.half, formatMinutes), note: totals.longest === null ? undefined : `longest ${formatMinutes(totals.longest)}` },
          { label: 'Half were looked at within', value: formatMinutes(totals.triageHalf), was: describeChange(totals.triageHalf, earlier?.triageHalf, formatMinutes) },
          { label: 'Doctor in time', value: totals.withTarget ? `${totals.inTime} of ${totals.withTarget}` : '—', note: totals.withTarget ? undefined : 'No times are set yet' },
          { label: 'Police cases', value: totals.policeCases, was: describeChange(totals.policeCases, earlier?.policeCases) },
        ]}
      />
      <ComparedWith before={before} />
      <DataTable query={{ data: priorities.filter((row) => row.came > 0).map((row) => ({ ...row, key: row.priority ?? 'none' })) }} columns={priorityColumns} empty="Nobody came to the emergency department during these days." />
      <Columns sideWidth="minmax(0, 1fr)" side={<DataTable query={{ data: rowsOf(CAME_BY, cameBy) }} columns={counted('How they came')} empty="Nobody came." />}>
        <DataTable query={{ data: rowsOf(OUTCOME_LABELS, outcomes) }} columns={counted('How it ended')} empty="Nobody has left yet." />
      </Columns>
      <Typography variant="body2" color="textSecondary">A patient counts on the day they came, by how urgent it was at the first look. The wait runs from the arrival until a doctor took the patient.</Typography>
    </Box>
  )
}

export default EmergencyReport
