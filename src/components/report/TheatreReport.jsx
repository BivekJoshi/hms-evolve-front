import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import ComparedWith from './ComparedWith.jsx'
import DataTable from '../common/DataTable.jsx'
import Figures from '../common/Figures.jsx'
import { describeChange } from '../../helper/compare.js'

/** In hours, however many: a room's use is never counted in days. */
function hours(minutes) {
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`
}

/** "20 min late", "5 min early". */
function describeDelay(minutes) {
  if (minutes === null) return '—'
  if (minutes === 0) return 'On time'
  return `${Math.abs(minutes)} min ${minutes > 0 ? 'late' : 'early'}`
}

const columns = [
  { label: 'Room', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}{!row.isActive && ' (closed)'}</Typography> },
  { label: 'Operations', align: 'right', render: (row) => row.done },
  { label: 'Emergencies', align: 'right', wide: true, render: (row) => row.emergencies },
  { label: 'Cancelled', align: 'right', render: (row) => row.cancelled },
  { label: 'Planned', align: 'right', wide: true, nowrap: true, render: (row) => (row.plannedMinutes ? hours(row.plannedMinutes) : '—') },
  { label: 'In use', align: 'right', nowrap: true, render: (row) => (row.usedMinutes ? hours(row.usedMinutes) : '—') },
  { label: 'Began, on average', align: 'right', nowrap: true, render: (row) => describeDelay(row.averageDelay) },
]

/** How the operating rooms were used. */
function TheatreReport({ data }) {
  const { rooms, totals, lateMinutes, before } = data
  const earlier = before?.totals
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      <Figures
        items={[
          { label: 'Operations', value: totals.done, was: describeChange(totals.done, earlier?.done), note: [totals.emergencies && `${totals.emergencies} as an emergency`, totals.open && `${totals.open} still to be done`].filter(Boolean).join(', ') || undefined },
          { label: 'Cancelled', value: totals.cancelled, was: describeChange(totals.cancelled, earlier?.cancelled) },
          { label: 'Rooms in use', value: totals.usedMinutes ? hours(totals.usedMinutes) : '—', was: describeChange(totals.usedMinutes, earlier?.usedMinutes, hours), note: totals.plannedMinutes ? `${hours(totals.plannedMinutes)} planned` : undefined },
          { label: 'Began late', value: totals.late, was: describeChange(totals.late, earlier?.late), note: `of ${totals.timed} begun, emergencies aside` },
        ]}
      />
      <ComparedWith before={before} />
      <DataTable query={{ data: rooms }} columns={columns} empty="No operating rooms yet." />
      <Typography variant="body2" color="textSecondary">
        An operation counts on the day it was planned for. A room is in use from sign in to sign out. Late means more than {lateMinutes} minutes after the plan.
      </Typography>
    </Box>
  )
}

export default TheatreReport
