import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Figures from './Figures.jsx'
import DataTable from '../common/DataTable.jsx'

const percent = (value) => (value === null ? '—' : `${value}%`)

const columns = [
  { label: 'Ward', render: (row) => <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography> },
  { label: 'Beds', align: 'right', render: (row) => row.beds },
  { label: 'Taken now', align: 'right', render: (row) => row.takenNow },
  { label: 'Days charged', align: 'right', render: (row) => row.chargedDays },
  { label: 'How full', align: 'right', render: (row) => percent(row.fullPercent) },
]

/** How the beds were used. */
function BedReport({ data }) {
  const { wards, totals, admitted, discharged, averageDays } = data
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      <Figures
        items={[
          { label: 'How full', value: percent(totals.fullPercent), note: `${totals.takenNow} of ${totals.beds} beds taken now` },
          { label: 'Days charged', value: totals.chargedDays },
          { label: 'Admitted', value: admitted },
          { label: 'Discharged', value: discharged, note: averageDays === null ? undefined : `after ${averageDays} days on average` },
        ]}
      />
      <DataTable query={{ data: wards }} columns={columns} empty="No wards yet." />
      <Typography variant="body2" color="text.secondary">
        "How full" is the share of beds with a patient in them at the end of each day, for beds that are in use today. Days charged count the first and the last day of a stay.
      </Typography>
    </Box>
  )
}

export default BedReport
