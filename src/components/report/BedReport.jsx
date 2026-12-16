import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import ComparedWith from './ComparedWith.jsx'
import Figures from '../common/Figures.jsx'
import DataTable from '../common/DataTable.jsx'
import Panel from '../common/Panel.jsx'
import { STAY_OUTCOMES } from '../../constants/admission.js'
import { describeChange } from '../../helper/compare.js'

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
  const { wards, totals, admitted, discharged, averageDays, outcomes, before } = data
  const ended = Object.entries(STAY_OUTCOMES).filter(([key]) => outcomes[key])
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
      <Figures
        items={[
          { label: 'How full', value: percent(totals.fullPercent), was: before && before.totals.fullPercent !== null ? `was ${percent(before.totals.fullPercent)}` : undefined, note: `${totals.takenNow} of ${totals.beds} beds taken now` },
          { label: 'Days charged', value: totals.chargedDays, was: describeChange(totals.chargedDays, before?.totals.chargedDays) },
          { label: 'Admitted', value: admitted, was: describeChange(admitted, before?.admitted) },
          { label: 'Discharged', value: discharged, was: describeChange(discharged, before?.discharged), note: averageDays === null ? undefined : `after ${averageDays} days on average` },
        ]}
      />
      <ComparedWith before={before} />
      <DataTable query={{ data: wards }} columns={columns} empty="No wards yet." />
      {ended.length > 0 && <Panel title="How stays ended"><Box component="dl" sx={{ m: 0, display: 'flex', flexWrap: 'wrap', columnGap: 4, rowGap: 1 }}>{ended.map(([key, label]) => <Box key={key}><Typography component="dt" variant="body2" color="textSecondary">{label}</Typography><Typography component="dd" sx={{ m: 0, fontWeight: 600 }}>{outcomes[key]}</Typography></Box>)}</Box></Panel>}
      <Typography variant="body2" color="textSecondary">
        "How full" is the share of beds with a patient in them at the end of each day, for beds that are in use today. Days charged count the first and the last day of a stay.
      </Typography>
    </Box>
  )
}

export default BedReport
