import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import ColumnChart from '../common/ColumnChart.jsx'
import Columns from '../common/Columns.jsx'
import DataTable from '../common/DataTable.jsx'
import Figures from '../common/Figures.jsx'
import Panel from '../common/Panel.jsx'
import ComparedWith from './ComparedWith.jsx'
import { READY_LABELS } from '../../constants/reports.js'
import { describeChange } from '../../helper/compare.js'
import { formatMinutes } from '../../utils/format.js'

const doctorColumns = [
  { label: 'Doctor', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> },
  { label: 'Came', align: 'right', render: (row) => row.came },
  { label: 'Half waited under', align: 'right', nowrap: true, render: (row) => formatMinutes(row.half) },
  { label: '9 in 10 under', align: 'right', nowrap: true, render: (row) => formatMinutes(row.most) },
  { label: 'Longest', align: 'right', nowrap: true, wide: true, render: (row) => formatMinutes(row.longest) },
  { label: 'With the doctor', align: 'right', nowrap: true, wide: true, render: (row) => formatMinutes(row.visit) },
  { label: 'Did not come', align: 'right', render: (row) => row.missed },
]

const readyColumns = [
  { label: 'Ready', render: (row) => <Typography sx={{ fontWeight: 600 }}>{READY_LABELS[row.what]}</Typography> },
  { label: 'Done', align: 'right', render: (row) => row.done },
  { label: 'Half within', align: 'right', nowrap: true, render: (row) => formatMinutes(row.half) },
  { label: '9 in 10 within', align: 'right', nowrap: true, render: (row) => formatMinutes(row.most) },
  { label: 'Our own part', align: 'right', nowrap: true, wide: true, render: (row) => formatMinutes(row.own) },
]

/** 9 → "9 am", 12 → "12 pm". */
const sayHour = (hour) => `${hour % 12 || 12} ${hour < 12 ? 'am' : 'pm'}`

/** Every hour between the first and the last someone came in, also those when nobody did. */
function hourBars(hours) {
  const first = hours[0].hour
  const byHour = new Map(hours.map((row) => [row.hour, row]))
  return Array.from({ length: hours.at(-1).hour - first + 1 }, (_, i) => {
    const { came = 0, half = null } = byHour.get(first + i) ?? {}
    const title = half === null ? 'Not known' : `Half waited under ${formatMinutes(half)}`
    return { key: first + i, value: half, label: (first + i) % 12 || 12, title: came ? title : 'Nobody came', note: `${sayHour(first + i)} · ${came === 1 ? '1 patient' : `${came} patients`}` }
  })
}

/** How long patients waited for the doctor, and for results and medicines. */
function WaitingReport({ data }) {
  const { totals, doctors, hours, ready, before } = data
  const earlier = before?.totals
  const unknown = totals.came - totals.timed
  const bars = hours.some((row) => row.half !== null) ? hourBars(hours) : []

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      <Figures
        items={[
          { label: 'Half waited under', value: formatMinutes(totals.half), was: describeChange(totals.half, earlier?.half, formatMinutes) },
          { label: '9 in 10 waited under', value: formatMinutes(totals.most), was: describeChange(totals.most, earlier?.most, formatMinutes), note: totals.longest === null ? undefined : `longest ${formatMinutes(totals.longest)}` },
          { label: 'Patients who came', value: totals.came, was: describeChange(totals.came, earlier?.came) },
          { label: 'Did not come', value: totals.missed, was: describeChange(totals.missed, earlier?.missed) },
        ]}
      />
      <ComparedWith before={before} />
      <DataTable query={{ data: doctors }} columns={doctorColumns} empty="Nobody checked in during these days." />
      <Columns
        sideWidth="minmax(0, 1fr)"
        side={
          <DataTable query={{ data: ready.map((row) => ({ ...row, key: row.what })) }} columns={readyColumns} empty="No results or medicines became ready during these days." />
        }
      >
        <Panel title="By the hour patients came in" note="Half waited less than this">
          {bars.length > 0 ? (
            <ColumnChart
              bars={bars}
              sayTick={(tick) => `${tick} min`}
              summary={`Half waited less than: ${hours.filter((row) => row.half !== null).map((row) => `${sayHour(row.hour)}, ${formatMinutes(row.half)}`).join('; ')}`}
            />
          ) : (
            <Typography color="textSecondary">No waits to show.</Typography>
          )}
        </Panel>
      </Columns>
      <Typography variant="body2" color="textSecondary">
        A wait runs from checking in, or from the time of the appointment for who came early, until the patient is called or the doctor starts the notes.
        {unknown > 0 && ` For ${unknown === 1 ? 'one patient' : `${unknown} patients`} it is not known.`} Results and medicines are timed from the order, or the end of the visit, until they were ready; "our own part" starts with the sample or the last picture. Tests sent to another lab are left out.
      </Typography>
    </Box>
  )
}

export default WaitingReport
