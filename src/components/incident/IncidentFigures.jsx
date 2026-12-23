import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import ColumnChart from '../common/ColumnChart.jsx'
import DataTable from '../common/DataTable.jsx'
import PageLoader from '../common/PageLoader.jsx'
import Panel from '../common/Panel.jsx'
import { COMPLAINT_ABOUT, INCIDENT_KINDS } from '../../constants/incident.js'
import { useIncidentFigures } from '../../hooks/useIncidents.js'
import { formatMonth } from '../../utils/hospitalTime.js'

const shortMonth = (month) => formatMonth(month).slice(0, 3)

/** One kind of thing over twelve months: all of them as columns, and each kind as numbers. */
function Counts({ title, months, rows, labels }) {
  const totals = months.map((month, i) => ({ month, count: rows.reduce((sum, row) => sum + row.counts[i], 0) }))
  const sum = totals.reduce((all, { count }) => all + count, 0)
  return (
    <Panel title={title} note={`${sum} in twelve months`}>
      {sum > 0 && (
        <>
          <ColumnChart
            strongLast
            bars={totals.map(({ month, count }, i) => ({ key: month, value: count, label: (months.length - i) % 2 ? shortMonth(month) : '', title: formatMonth(month), note: String(count) }))}
            sayTick={(tick) => (Number.isInteger(tick) ? String(tick) : '')}
            summary={`${title} each month: ${totals.map(({ month, count }) => `${formatMonth(month)}, ${count}`).join('; ')}`}
          />
          <Box sx={{ mt: 2 }}>
            <DataTable
              query={{ data: rows.filter((row) => row.total).map((row) => ({ ...row, id: row.kind })) }}
              columns={[
                { label: 'Kind', render: (row) => labels[row.kind] },
                { label: 'All', align: 'right', render: (row) => <strong>{row.total}</strong> },
                ...months.map((month, i) => ({ label: shortMonth(month), align: 'right', wide: i < months.length - 1, render: (row) => row.counts[i] || '—' })),
              ]}
            />
          </Box>
        </>
      )}
    </Panel>
  )
}

/** How many of each kind in each of the last twelve months. */
function IncidentFigures() {
  const { data, isPending, error } = useIncidentFigures()
  if (isPending) return <PageLoader />
  if (error) return <Alert severity="error">{error.message}</Alert>
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      <Counts title="Incidents" months={data.months} rows={data.incidents} labels={INCIDENT_KINDS} />
      <Counts title="Complaints" months={data.months} rows={data.complaints} labels={COMPLAINT_ABOUT} />
      <Counts title="Praise" months={data.months} rows={data.praise} labels={COMPLAINT_ABOUT} />
    </Box>
  )
}

export default IncidentFigures
