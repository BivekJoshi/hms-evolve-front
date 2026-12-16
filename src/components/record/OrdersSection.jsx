import { useState } from 'react'
import Box from '@mui/material/Box'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Section from './Section.jsx'
import Panel from '../common/Panel.jsx'
import TrendChart from '../common/TrendChart.jsx'
import ImagingReportSheet from '../imaging/ImagingReportSheet.jsx'
import { LabReportSheet } from '../lab/LabPrintouts.jsx'
import ImagingPanel from '../visit/ImagingPanel.jsx'
import LabPanel from '../visit/LabPanel.jsx'
import { describeFlag } from '../../constants/lab.js'
import { labTrends } from '../../helper/labTrends.js'
import { useOrderChanges, useSection } from '../../hooks/useRecords.js'

/** One measured value over time, for all that were measured more than once. */
function LabTrend({ orders }) {
  const trends = labTrends(orders)
  const [key, setKey] = useState(null)
  if (!trends.length) return null
  const trend = trends.find((item) => item.key === key) ?? trends[0]

  return (
    <Panel
      title="Over time"
      action={
        <TextField select size="small" value={trend.key} onChange={(event) => setKey(event.target.value)} slotProps={{ htmlInput: { 'aria-label': 'Measured value' } }} sx={{ minWidth: 220 }}>
          {trends.map((item) => <MenuItem key={item.key} value={item.key}>{item.label}</MenuItem>)}
        </TextField>
      }
    >
      <TrendChart
        key={trend.key}
        label={trend.label}
        unit={trend.unit}
        names={['']}
        normal={trend.normal}
        points={trend.points.map(({ id, at, value, flag, isCritical }) => ({ id, at, values: [value], isOff: Boolean(describeFlag(flag, isCritical)), note: describeFlag(flag, isCritical) }))}
      />
    </Panel>
  )
}

const KINDS = {
  'lab-orders': { List: LabPanel, Sheet: LabReportSheet },
  'imaging-orders': { List: ImagingPanel, Sheet: ImagingReportSheet },
}

/** Lab tests ("lab-orders"), or X-rays and scans ("imaging-orders"), from all visits and stays: order, follow, print. */
function OrdersSection({ record, part, onPrint }) {
  const { patient, now } = record
  const { List, Sheet } = KINDS[part]
  const query = useSection(patient.id, part)
  const changes = useOrderChanges(patient.id, part)
  const isBetween = !now.visit && now.stay?.status !== 'ADMITTED'

  return (
    <Section query={query}>
      {({ rows, total }) => (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2.5 }}>
          {part === 'lab-orders' && <LabTrend orders={rows} />}
          <List
            wide
            id={patient.id}
            orders={rows}
            canOrder={!patient.diedAt}
            belongsHere={(order) => order.isMine}
            note={isBetween && !patient.diedAt ? 'Not here for a visit now: what you order is paid at the front desk first' : undefined}
            onPrint={(order) => onPrint(<Sheet order={order} />)}
            {...changes}
          />
          {total > rows.length && <Typography variant="body2" color="textSecondary">Showing the latest {rows.length} of {total} orders.</Typography>}
        </Box>
      )}
    </Section>
  )
}

export default OrdersSection
